import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { hasPdfHeader, reportPdfProblem, reportSourceSchema, revisedReportSchema } from "@/lib/report-files";

const fileInput = reportSourceSchema.extend({ name: z.string().min(1).max(200), size: z.number().int().min(1).max(20 * 1024 * 1024) });
const BUCKET = "application-files";

export const getRevisedReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reportSourceSchema.parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error } = data.kind === "client"
      ? await context.supabase.from("client_report_reviews").select("revised_report").eq("application_id", data.id).maybeSingle()
      : await context.supabase.from("startup_diagnostics").select("revised_report").eq("id", data.id).maybeSingle();
    if (error) throw new Error("수정본을 불러오지 못했습니다.");
    const parsed = revisedReportSchema.safeParse(row?.revised_report);
    return parsed.success ? parsed.data : null;
  });

export const createReportUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => fileInput.parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const problem = reportPdfProblem(data.name, data.size);
    if (problem) throw new Error(problem);
    const { data: row, error } = data.kind === "client"
      ? await context.supabase.from("client_report_reviews").select("revised_report").eq("application_id", data.id).maybeSingle()
      : await context.supabase.from("startup_diagnostics").select("revised_report").eq("id", data.id).maybeSingle();
    if (error || !row) throw new Error("먼저 상담 분석 내용을 저장해 주세요.");
    const path = `reports/${data.kind}/${data.id}/${context.userId}/${crypto.randomUUID()}.pdf`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error: uploadError } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path);
    if (uploadError || !signed) throw new Error("PDF를 올릴 준비를 하지 못했습니다.");
    return { path, token: signed.token };
  });

export const saveRevisedReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => fileInput.extend({ path: z.string().max(400) }).parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const prefix = `reports/${data.kind}/${data.id}/${context.userId}/`;
    const suffix = data.path.slice(prefix.length);
    if (!data.path.startsWith(prefix) || !/^[a-f0-9-]{36}\.pdf$/.test(suffix)) throw new Error("파일 경로를 확인해 주세요.");
    const { data: file, error: fileError } = await context.supabase.storage.from(BUCKET).download(data.path);
    if (fileError || !file) throw new Error("올린 PDF를 확인하지 못했습니다.");
    const problem = reportPdfProblem(data.name, file.size);
    if (problem || file.size !== data.size || !hasPdfHeader(new Uint8Array(await file.slice(0, 5).arrayBuffer()))) throw new Error(problem || "올바른 PDF 파일이 아닙니다.");
    const metadata = { name: data.name, path: data.path, size: file.size, uploadedAt: new Date().toISOString() };
    const { data: saved, error } = data.kind === "client"
      ? await context.supabase.from("client_report_reviews").update({ revised_report: metadata }).eq("application_id", data.id).select("revised_report").single()
      : await context.supabase.from("startup_diagnostics").update({ revised_report: metadata }).eq("id", data.id).select("revised_report").single();
    if (error || !saved) throw new Error("수정본 정보를 저장하지 못했습니다. 다시 저장해 주세요.");
    return metadata;
  });

export const getRevisedReportUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reportSourceSchema.parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error } = data.kind === "client"
      ? await context.supabase.from("client_report_reviews").select("revised_report").eq("application_id", data.id).single()
      : await context.supabase.from("startup_diagnostics").select("revised_report").eq("id", data.id).single();
    const metadata = revisedReportSchema.safeParse(row?.revised_report);
    if (error || !metadata.success) throw new Error("저장된 수정본이 없습니다.");
    const { data: signed, error: signError } = await context.supabase.storage.from(BUCKET).createSignedUrl(metadata.data.path, 60);
    if (signError || !signed) throw new Error("수정본을 열지 못했습니다.");
    return { url: signed.signedUrl, name: metadata.data.name };
  });