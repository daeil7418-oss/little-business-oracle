import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { applicationSchema, LECTURES } from "@/lib/applications";

/** Public: anyone can apply. Saved with server credentials; no one but operators can read. */
export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.kind === "lecture" && !LECTURES.some((l) => l.title === data.lectureTitle))
      throw new Error("강의를 다시 선택해 주세요.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const row =
      data.kind === "consulting"
        ? {
            kind: "consulting",
            areas: data.areas,
            industry: data.industry,
            concern: data.concern,
            preferred_date: data.preferredDate,
            preferred_slot: data.preferredSlot,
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
