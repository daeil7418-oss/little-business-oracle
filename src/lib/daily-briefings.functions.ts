import { assertOperator } from "@/lib/operator-check.server-safe";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { kstDateString } from "./startup-announcements";
import { DAILY_BRIEFING_INSTRUCTIONS } from "./assistant-policy";

type BriefingRow = {
  briefing_date: string;
  content: string;
  created_at: string;
  updated_at: string;
};

function response(row: BriefingRow, cached: boolean) {
  return {
    date: row.briefing_date,
    content: row.content,
    createdAt: row.created_at,
    status: row.content ? ("complete" as const) : ("generating" as const),
    cached,
  };
}

export const getDailyBriefing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ regenerate: z.boolean().optional() }).optional())
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const today = kstDateString(new Date());
    const regenerate = data?.regenerate ?? false;
    const select = () =>
      context.supabase
        .from("daily_briefings")
        .select("briefing_date,content,created_at,updated_at")
        .eq("user_id", context.userId)
        .eq("briefing_date", today)
        .maybeSingle();
    const existing = await select();
    if (existing.error) throw new Error("저장된 오늘의 브리핑을 불러오지 못했습니다.");
    if (existing.data?.content && !regenerate) return response(existing.data, true);
    if (
      existing.data &&
      !existing.data.content &&
      !regenerate &&
      Date.now() - new Date(existing.data.updated_at).getTime() < 120_000
    ) {
      return response(existing.data, false);
    }

    let claimed = false;
    if (existing.data) {
      const claim = await context.supabase
        .from("daily_briefings")
        .update({ updated_at: new Date().toISOString() })
        .eq("user_id", context.userId)
        .eq("briefing_date", today);
      claimed = !claim.error;
    } else {
      const claim = await context.supabase.from("daily_briefings").insert({
        user_id: context.userId,
        briefing_date: today,
        content: "",
        source_summary: {},
      });
      claimed = !claim.error;
      if (claim.error?.code === "23505") {
        const concurrent = await select();
        if (concurrent.data) return response(concurrent.data, Boolean(concurrent.data.content));
      }
    }
    if (!claimed) throw new Error("오늘의 브리핑을 준비하지 못했습니다. 다시 시도해 주세요.");

    const { buildAssistantContext } = await import("./assistant-context.server");
    const source = await buildAssistantContext(
      context.supabase,
      context.userId,
      process.env["DATA_GO_KEY"],
    );
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    let content = "";
    try {
      const result = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: DAILY_BRIEFING_INSTRUCTIONS,
        input: `다음은 오늘 수신한 외부 정보와 앱이 계산한 요약이다. 장부 원본은 제공하지 않았다.\n${JSON.stringify(source)}`,
        max_output_tokens: 1800,
      });
      content = result.output
        .flatMap((item) =>
          item.type === "message"
            ? item.content.flatMap((part) =>
                part.type === "output_text"
                  ? [part.text]
                  : part.type === "refusal"
                    ? [part.refusal]
                    : [],
              )
            : [],
        )
        .join("\n")
        .trim();
      if (!content) throw new Error("empty briefing");
    } catch (error) {
      console.error(
        "Daily briefing generation failed",
        error instanceof GatewayError ? { code: error.code, ids: error.ids } : "Unexpected error",
      );
      await context.supabase
        .from("daily_briefings")
        .update({
          content: existing.data?.content ?? "",
          source_summary: source,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", context.userId)
        .eq("briefing_date", today);
      throw new Error(
        error instanceof GatewayError && error.httpStatus === 402
          ? "AI 이용 한도를 확인해 주세요. 저장된 브리핑은 유지됩니다."
          : "오늘의 브리핑을 만들지 못했습니다. [다시 만들기]를 눌러 주세요.",
      );
    }
    const saved = await context.supabase
      .from("daily_briefings")
      .update({ content, source_summary: source, updated_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .eq("briefing_date", today)
      .select("briefing_date,content,created_at,updated_at")
      .single();
    if (saved.error || !saved.data) throw new Error("완성된 브리핑을 저장하지 못했습니다.");
    return response(saved.data, false);
  });
