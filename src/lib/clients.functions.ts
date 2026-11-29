import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { inventorySchema, saleSchema } from "@/lib/sales-storage";
import { ANALYSIS_STATUSES, DEFAULT_MATERIAL_REQUEST } from "@/lib/clients";
import { applicationPresentation } from "@/lib/application-presentation";
import { AREA_LABELS } from "@/lib/applications";
import { answersSchema, summarize } from "@/lib/diagnosis";

const idSchema = z.object({ applicationId: z.string().uuid() });

export const listClients = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("applications")
      .select("id,business_name,name,industry,areas,created_at,status")
      .eq("kind", "consulting")
      .in("status", [...ANALYSIS_STATUSES])
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error("업체 목록을 불러오지 못했습니다.");
    return data;
  });

export const getApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("applications")
      .select("*")
      .eq("id", data.applicationId)
      .maybeSingle();
    if (error) throw new Error("업체 정보를 불러오지 못했습니다.");
    if (!row) throw new Error("업체를 찾지 못했습니다.");
    let diagnosisSummary: { label: string; value: string }[] = [];
    if (row.diagnosis_id) {
      const { data: diagnosis, error: diagnosisError } = await context.supabase.from("startup_diagnostics").select("answers").eq("id", row.diagnosis_id).single();
      if (diagnosisError) throw new Error("진단 답변을 불러오지 못했습니다.");
      const parsed = answersSchema.safeParse(diagnosis.answers);
      if (parsed.success) diagnosisSummary = summarize(parsed.data);
    }
    return { ...applicationPresentation(row), diagnosisSummary };
  });

export const setInitialAnalysisAreas = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema.extend({ areas: z.array(z.enum(AREA_LABELS)).min(1).max(6) }))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error: readError } = await context.supabase.from("applications").select("*").eq("id", data.applicationId).eq("kind", "consulting").single();
    if (readError || !row || applicationPresentation(row).areas.length)
      throw new Error("분석 분야가 미정인 신청만 설정할 수 있습니다.");
    const presented = applicationPresentation(row);
    const { data: saved, error } = await context.supabase.from("applications").update({ areas: data.areas, concern: presented.concern, consultation_purpose: presented.consultation_purpose, preferred_schedule_text: presented.preferred_schedule_text, consult_method: presented.consult_method, applicant_type: presented.applicant_type }).eq("id", row.id).eq("concern", row.concern).select("id").maybeSingle();
    if (error || !saved) throw new Error("분석 분야를 저장하지 못했습니다. 화면을 새로고침해 주세요.");
    return { ok: true };
  });

export const reviewApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    idSchema.extend({
      action: z.enum(["approve", "reject"]),
      message: z.string().trim().max(1000),
    }),
  )
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    if (data.action === "reject" && !data.message) throw new Error("거부 사유를 적어 주세요.");
    const update =
      data.action === "approve"
        ? {
            status: "자료 요청",
            material_request_message: data.message || DEFAULT_MATERIAL_REQUEST,
            rejection_reason: "",
          }
        : { status: "거부", rejection_reason: data.message, material_request_message: "" };
    const { data: row, error } = await context.supabase
      .from("applications")
      .update(update)
      .eq("id", data.applicationId)
      .eq("kind", "consulting")
      .eq("status", "승인 대기")
      .select("id")
      .maybeSingle();
    if (error) throw new Error("신청 상태를 바꾸지 못했습니다.");
    if (!row) throw new Error("승인 대기 중인 신청만 검토할 수 있습니다.");
    return { ok: true };
  });

export const getClientData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const [s, i] = await Promise.all([
      context.supabase
        .from("client_sales_uploads")
        .select("file_name,sales")
        .eq("application_id", data.applicationId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      context.supabase
        .from("client_inventory_uploads")
        .select("file_name,inventory")
        .eq("application_id", data.applicationId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    if (s.error || i.error) throw new Error("업체 자료를 불러오지 못했습니다.");
    return {
      salesFileName: s.data?.file_name ?? "",
      sales: s.data ? saleSchema.array().parse(s.data.sales) : [],
      inventory: i.data ? inventorySchema.array().parse(i.data.inventory) : [],
    };
  });

export const saveClientSales = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    idSchema.extend({ fileName: z.string().min(1).max(200), sales: z.array(saleSchema).min(1) }),
  )
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("client_sales_uploads")
      .insert({ application_id: data.applicationId, file_name: data.fileName, sales: data.sales });
    if (error) throw new Error("업체 매출을 저장하지 못했습니다.");
    const { error: statusError } = await context.supabase
      .from("applications")
      .update({ status: "분석 중" })
      .eq("id", data.applicationId)
      .in("status", ["자료 요청", "자료 접수"]);
    if (statusError) throw new Error("분석 상태를 바꾸지 못했습니다.");
    return { ok: true };
  });

export const saveClientInventory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    idSchema.extend({
      fileName: z.string().min(1).max(200),
      inventory: z.array(inventorySchema).min(1),
    }),
  )
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("client_inventory_uploads")
      .insert({
        application_id: data.applicationId,
        file_name: data.fileName,
        inventory: data.inventory,
      });
    if (error) throw new Error("업체 재고를 저장하지 못했습니다.");
    const { error: statusError } = await context.supabase
      .from("applications")
      .update({ status: "분석 중" })
      .eq("id", data.applicationId)
      .in("status", ["자료 요청", "자료 접수"]);
    if (statusError) throw new Error("분석 상태를 바꾸지 못했습니다.");
    return { ok: true };
  });

const opinionsSchema = z.record(z.string().max(5000));

export const getClientReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("client_report_reviews")
      .select("analysis_opinions,consultant_comment,confirmed_at")
      .eq("application_id", data.applicationId)
      .maybeSingle();
    if (error) throw new Error("저장된 분석 의견을 불러오지 못했습니다.");
    return {
      opinions: opinionsSchema.parse(row?.analysis_opinions ?? {}),
      consultantComment: row?.consultant_comment ?? "",
      confirmedAt: row?.confirmed_at ?? null,
    };
  });

export const saveClientReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    idSchema.extend({ opinions: opinionsSchema, consultantComment: z.string().max(10000) }),
  )
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: application, error: applicationError } = await context.supabase
      .from("applications")
      .select("areas")
      .eq("id", data.applicationId)
      .single();
    if (applicationError) throw new Error("업체의 신청 분야를 확인하지 못했습니다.");
    const opinions = Object.fromEntries(
      Object.entries(data.opinions).filter(([area]) => application.areas.includes(area)),
    );
    const { error } = await context.supabase.from("client_report_reviews").upsert({
      application_id: data.applicationId,
      analysis_opinions: opinions,
      consultant_comment: data.consultantComment,
      confirmed_at: null,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("분석 의견을 저장하지 못했습니다.");
    const { error: statusError } = await context.supabase
      .from("applications")
      .update({ status: "분석 중" })
      .eq("id", data.applicationId)
      .eq("status", "리포트 준비 완료");
    if (statusError) throw new Error("수정된 리포트 상태를 바꾸지 못했습니다.");
    return { ok: true };
  });

export const confirmClientReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const confirmedAt = new Date().toISOString();
    const { data: row, error } = await context.supabase
      .from("client_report_reviews")
      .update({ confirmed_at: confirmedAt, updated_at: confirmedAt })
      .eq("application_id", data.applicationId)
      .select("application_id")
      .maybeSingle();
    if (error || !row) throw new Error("먼저 분석 의견을 저장해 주세요.");
    const { error: statusError } = await context.supabase
      .from("applications")
      .update({ status: "리포트 준비 완료" })
      .eq("id", data.applicationId);
    if (statusError) throw new Error("리포트 준비 완료 상태로 바꾸지 못했습니다.");
    return { ok: true, confirmedAt };
  });
