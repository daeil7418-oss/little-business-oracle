import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { scheduleSchema } from "@/lib/consultation-schedule";

export const saveConsultationSchedule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ applicationId: z.string().uuid(), schedule: scheduleSchema }))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("applications")
      .update({ consultation_schedule: data.schedule })
      .eq("id", data.applicationId)
      .eq("kind", "consulting")
      .select("id")
      .maybeSingle();
    if (error || !row) throw new Error("일정을 저장하지 못했습니다.");
    return { ok: true };
  });
