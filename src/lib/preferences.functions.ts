import { assertOperator } from "@/lib/operator-check.server-safe";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
export const getAnalysisPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("analysis_preferences")
      .select("period,grouping")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("분석 조건을 불러오지 못했습니다.");
    return data;
  });
export const saveAnalysisPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      period: z.enum(["7", "14", "30", "all"]),
      grouping: z.enum(["일별", "주별", "월별", "분기별"]),
    }),
  )
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("analysis_preferences").upsert({
      user_id: context.userId,
      period: data.period,
      grouping: data.grouping,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("분석 조건을 저장하지 못했습니다.");
    return data;
  });
