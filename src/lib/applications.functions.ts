import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { z } from "zod";
import { createConsentRecord } from "@/lib/customer-consent";
import { publicAppointments } from "@/lib/consultation-schedule";
import {
  applicationSchema,
  attachmentSchema,
  fileExt,
  fileMetaSchema,
  fileProblem,
  LECTURES,
  MAX_FILES,
} from "@/lib/applications";
import {
  canReceiveMaterials,
  LOOKUP_ERROR,
  normalizeApplicationNumber,
  phoneLastFour,
  STATUSES,
} from "@/lib/clients";

const BUCKET = "application-files";
const idSchema = z.object({ applicationId: z.string().uuid() });
const applicantSchema = z.object({
  applicationNumber: z.string().trim().min(12).max(12),
  phoneLast4: z.string().regex(/^\d{4}$/),
});
const filesShape = { files: z.array(fileMetaSchema).min(1).max(MAX_FILES) };
type Attachment = { name: string; path: string; size: number };

function validateFiles(files: { name: string; size: number }[]) {
  files.forEach((file, index) => {
    const problem = fileProblem(file.name, file.size, index);
    if (problem) throw new Error(problem);
  });
}

/** Public: anyone can apply without an account. Only operators can read saved applications. */
export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.kind === "lecture" && !LECTURES.some((lecture) => lecture.title === data.lectureTitle))
      throw new Error("강의를 다시 선택해 주세요.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const row =
      data.kind === "consulting"
        ? {
            kind: "consulting",
            areas: data.areas,
            industry: data.industry,
            concern: data.concern,
            business_name: data.businessName ?? "",
            status: "승인 대기",
          }
        : { kind: "lecture", lecture_title: data.lectureTitle, status: "신청" };
    const { data: saved, error } = await supabaseAdmin
      .from("applications")
      .insert({
        ...row,
        applicant_type: data.applicantType,
        name: data.name,
        phone: data.phone,
        consent: true,
        consent_record: createConsentRecord(data.marketingConsent, new Date().toISOString()),
      })
      .select("id,application_number")
      .single();
    if (error || !saved) {
      console.error("application insert failed", error);
      throw new Error("신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    return { id: saved.id, applicationNumber: saved.application_number };
  });

export const listApplications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error("신청 목록을 불러오지 못했습니다.");
    return data;
  });

/** Public: returns only workflow status after both secrets match. */
export const lookupApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicantSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("applications")
      .select("status,material_request_message,rejection_reason,phone,consultation_schedule")
      .eq("kind", "consulting")
      .eq("application_number", normalizeApplicationNumber(data.applicationNumber))
      .maybeSingle();
    if (!row) {
      const { data: diagnosis } = await supabaseAdmin.from("startup_diagnostics").select("status,phone").eq("application_number", normalizeApplicationNumber(data.applicationNumber)).maybeSingle();
      if (!diagnosis || phoneLastFour(diagnosis.phone) !== data.phoneLast4) throw new Error(LOOKUP_ERROR);
      return { status: "승인 대기" as const, requestMessage: "", rejectionReason: "", consultationStatus: diagnosis.status };
    }
    if (phoneLastFour(row.phone) !== data.phoneLast4) throw new Error(LOOKUP_ERROR);
    return {
      status: z.enum(STATUSES).parse(row.status),
      requestMessage: row.material_request_message,
      rejectionReason: row.rejection_reason,
      appointments: publicAppointments(row.consultation_schedule),
    };
  });

/** Public upload slots are issued only for an approved application awaiting materials. */
export const createApplicantUploadUrls = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicantSchema.extend(filesShape).parse(input))
  .handler(async ({ data }) => {
    validateFiles(data.files);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("applications")
      .select("id,status,phone")
      .eq("kind", "consulting")
      .eq("application_number", normalizeApplicationNumber(data.applicationNumber))
      .maybeSingle();
    if (!row || phoneLastFour(row.phone) !== data.phoneLast4) throw new Error(LOOKUP_ERROR);
    if (!canReceiveMaterials(row.status)) throw new Error("지금은 자료를 올릴 수 없습니다.");
    const uploadId = crypto.randomUUID();
    const slots = [];
    for (const [index, file] of data.files.entries()) {
      const path = `applications/${row.id}/${uploadId}/${index}.${fileExt(file.name)}`;
      const { data: signed, error } = await supabaseAdmin.storage
        .from(BUCKET)
        .createSignedUploadUrl(path);
      if (error || !signed) throw new Error("파일을 올릴 준비를 하지 못했습니다.");
      slots.push({ name: file.name, size: file.size, path, token: signed.token });
    }
    return { uploadId, slots };
  });

export const submitApplicantAttachments = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicantSchema.extend(attachmentSchema.shape).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("applications")
      .select("id,status,phone,attachments")
      .eq("kind", "consulting")
      .eq("application_number", normalizeApplicationNumber(data.applicationNumber))
      .maybeSingle();
    if (!row || phoneLastFour(row.phone) !== data.phoneLast4) throw new Error(LOOKUP_ERROR);
    if (!canReceiveMaterials(row.status)) throw new Error("지금은 자료를 올릴 수 없습니다.");
    const prefix = `applications/${row.id}/${data.uploadId}`;
    const { data: listed } = await supabaseAdmin.storage.from(BUCKET).list(prefix, { limit: 100 });
    const present = new Set((listed ?? []).map((object) => `${prefix}/${object.name}`));
    const added = data.files.filter(
      (file) => file.path.startsWith(`${prefix}/`) && present.has(file.path),
    );
    if (!added.length) throw new Error("올린 파일을 확인하지 못했습니다. 다시 올려 주세요.");
    const current = Array.isArray(row.attachments)
      ? (row.attachments as unknown as Attachment[])
      : [];
    const attachments = [...current, ...added].filter(
      (file, index, all) => all.findIndex((other) => other.path === file.path) === index,
    );
    const { error } = await supabaseAdmin
      .from("applications")
      .update({ attachments, status: "자료 접수" })
      .eq("id", row.id)
      .eq("status", "자료 요청");
    if (error) throw new Error("자료 접수 상태를 저장하지 못했습니다.");
    return { ok: true };
  });

/** Operator only: short-lived link to an attachment belonging to the selected application. */
export const getAttachmentUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    idSchema.extend({ path: z.string().min(1).max(400) }).parse(input),
  )
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row } = await context.supabase
      .from("applications")
      .select("attachments")
      .eq("id", data.applicationId)
      .single();
    const files = Array.isArray(row?.attachments)
      ? (row.attachments as unknown as Attachment[])
      : [];
    if (!files.some((file) => file.path === data.path)) throw new Error("파일을 찾을 수 없습니다.");
    const { data: signed, error } = await context.supabase.storage
      .from(BUCKET)
      .createSignedUrl(data.path, 300);
    if (error || !signed) throw new Error("파일을 열지 못했습니다.");
    return { url: signed.signedUrl };
  });

export const createOperatorUploadUrls = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idSchema.extend(filesShape).parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    validateFiles(data.files);
    const uploadId = crypto.randomUUID();
    const slots = [];
    for (const [index, file] of data.files.entries()) {
      const path = `applications/${data.applicationId}/${uploadId}/${index}.${fileExt(file.name)}`;
      const { data: signed, error } = await context.supabase.storage
        .from(BUCKET)
        .createSignedUploadUrl(path);
      if (error || !signed) throw new Error("파일을 올릴 준비를 하지 못했습니다.");
      slots.push({ name: file.name, size: file.size, path, token: signed.token });
    }
    return { uploadId, slots };
  });

export const saveOperatorAttachments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idSchema.extend(attachmentSchema.shape).parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row } = await context.supabase
      .from("applications")
      .select("attachments,status")
      .eq("id", data.applicationId)
      .single();
    if (!row || (!canReceiveMaterials(row.status) && row.status !== "자료 접수"))
      throw new Error("자료 요청 상태에서만 파일을 접수할 수 있습니다.");
    const prefix = `applications/${data.applicationId}/${data.uploadId}`;
    const { data: listed } = await context.supabase.storage
      .from(BUCKET)
      .list(prefix, { limit: 100 });
    const present = new Set((listed ?? []).map((object) => `${prefix}/${object.name}`));
    const added = data.files.filter(
      (file) => file.path.startsWith(`${prefix}/`) && present.has(file.path),
    );
    if (!added.length) throw new Error("올린 파일을 확인하지 못했습니다.");
    const current = Array.isArray(row.attachments)
      ? (row.attachments as unknown as Attachment[])
      : [];
    const attachments = [...current, ...added].filter(
      (file, index, all) => all.findIndex((other) => other.path === file.path) === index,
    );
    const { error } = await context.supabase
      .from("applications")
      .update({ attachments, status: "자료 접수" })
      .eq("id", data.applicationId);
    if (error) throw new Error("자료를 저장하지 못했습니다.");
    return { ok: true };
  });
