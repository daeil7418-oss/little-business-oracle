import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { z } from "zod";
import { applicationSchema, fileExt, fileMetaSchema, fileProblem, LECTURES, MAX_FILES } from "@/lib/applications";

const BUCKET = "application-files";

/** Public: hands out one-time upload slots for allowed files only. */
export const createUploadUrls = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ files: z.array(fileMetaSchema).min(1).max(MAX_FILES) }).parse(input))
  .handler(async ({ data }) => {
    data.files.forEach((f, i) => {
      const p = fileProblem(f.name, f.size, i);
      if (p) throw new Error(p);
    });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const uploadId = crypto.randomUUID();
    const slots = [];
    for (const [i, f] of data.files.entries()) {
      const path = `pending/${uploadId}/${i}.${fileExt(f.name)}`;
      const { data: s, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path);
      if (error || !s) throw new Error("파일을 올릴 준비를 하지 못했습니다.");
      slots.push({ name: f.name, size: f.size, path, token: s.token });
    }
    return { uploadId, slots };
  });

/** Operator only: short-lived link to open an attached file. */
export const getAttachmentUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ path: z.string().startsWith("pending/").max(400) }).parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: s, error } = await context.supabase.storage.from(BUCKET).createSignedUrl(data.path, 300);
    if (error || !s) throw new Error("파일을 열지 못했습니다.");
    return { url: s.signedUrl };
  });

/** Public: anyone can apply. Saved with server credentials; no one but operators can read. */
export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.kind === "lecture" && !LECTURES.some((l) => l.title === data.lectureTitle))
      throw new Error("강의를 다시 선택해 주세요.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let attachments: { name: string; path: string; size: number }[] = [];
    if (data.kind === "consulting" && data.attachments?.files.length) {
      const prefix = `pending/${data.attachments.uploadId}`;
      const { data: listed } = await supabaseAdmin.storage.from(BUCKET).list(prefix, { limit: 100 });
      const present = new Set((listed ?? []).map((o) => `${prefix}/${o.name}`));
      attachments = data.attachments.files.filter((f) => f.path.startsWith(prefix + "/") && present.has(f.path));
    }
    const row =
      data.kind === "consulting"
        ? {
            kind: "consulting",
            areas: data.areas,
            industry: data.industry,
            concern: data.concern,
            preferred_date: data.preferredDate,
            preferred_slot: data.preferredSlot,
            attachments,
            business_name: data.businessName ?? "",
          }
        : { kind: "lecture", lecture_title: data.lectureTitle };
    const { data: saved, error } = await supabaseAdmin
      .from("applications")
      .insert({ ...row, applicant_type: data.applicantType, name: data.name, phone: data.phone, consent: true })
      .select("id")
      .single();
    if (error || !saved) {
      console.error("application insert failed", error);
      throw new Error("신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    return { id: saved.id };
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
