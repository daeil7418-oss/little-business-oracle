import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ASSISTANT_INSTRUCTIONS, GENERAL_INSTRUCTIONS } from "@/lib/assistant-policy";
import { redactPersonalInfo } from "@/lib/privacy";
import { isOperator } from "@/lib/operator-check.server-safe";
import { calculateDailyStartupCustomers } from "@/lib/startup-calculations";
import { canUseBusinessContext } from "@/lib/consultation-context";

export const Route = createFileRoute("/api/public/consultation")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
        if (!token) return new Response("로그인이 필요합니다.", { status: 401 });
        const { createClient } = await import("@supabase/supabase-js");
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key) return new Response("연결 설정을 확인해 주세요.", { status: 503 });
        const client = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            headers: { Authorization: `Bearer ${token}` },
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
                headers.delete("Authorization");
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });
        const { data: user, error: authError } = await client.auth.getUser(token);
        if (authError || !user.user) return new Response("로그인이 필요합니다.", { status: 401 });
        const parsed = z
          .object({
            question: z.string().min(1).max(2000),
            topic: z.enum(["startup", "business", "customer"]),
            history: z
              .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(10000) }))
              .max(10),
          })
          .safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("질문 형식을 확인해 주세요.", { status: 400 });
        const { buildAssistantContext } = await import("@/lib/assistant-context.server");
        const operator = canUseBusinessContext(parsed.data.topic, parsed.data.topic === "business" && await isOperator(client as never, user.user.id));
        let summary: unknown = null;
        if (operator) try {
          summary = await buildAssistantContext(client, user.user.id, process.env["DATA_GO_KEY"]);
        } catch {
          return new Response("경영 요약을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.", {
            status: 503,
          });
        }
        const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
        const encoder = new TextEncoder();
        const data = {
          ...parsed.data,
          question: redactPersonalInfo(parsed.data.question),
          history: parsed.data.history.map((message) => ({
            ...message,
            text: redactPersonalInfo(message.text),
          })),
        };
        const stream = new ReadableStream({
          async start(controller) {
            const send = (value: object) =>
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(value)}\n\n`));
            try {
              const response = await streamResponse(
                {
                  model: "openai/gpt-6-astra",
                  instructions: !operator
                    ? GENERAL_INSTRUCTIONS
                    : data.topic === "startup"
                      ? `${ASSISTANT_INSTRUCTIONS}\n창업 상담 질문에는 실제 준비 순서와 확인 기준을 답하되, 제공된 기록이 없는 수치는 기록 없음이라고 답한다. 앱이 계산한 창업 필요 고객 수가 null이 아니면 dailyCustomers 값을 그대로 사용하고 이 값을 기록 없음이라고 하지 않는다.`
                      : ASSISTANT_INSTRUCTIONS,
                  input: `${operator ? `경영 요약 및 오늘 수신 외부 정보: ${JSON.stringify(summary)}\n` : ""}앱이 계산한 창업 필요 고객 수: ${JSON.stringify(data.topic === "startup" ? calculateDailyStartupCustomers(data.question) : null)}\n최근 대화: ${JSON.stringify(data.history)}\n질문: ${data.question}`,
                  max_output_tokens: 1800,
                },
                { signal: request.signal },
              );
              let text = "";
              let completed = false;
              for await (const event of response) {
                if (event.type === "response.output_text.delta") {
                  text += event.delta;
                  send({ type: "delta", text: event.delta });
                }
                if (event.type === "response.completed") {
                  completed = true;
                  if (!text)
                    text = event.response.output
                      .flatMap((item) =>
                        item.type === "message"
                          ? item.content.flatMap((c) =>
                              c.type === "output_text"
                                ? [c.text]
                                : c.type === "refusal"
                                  ? [c.refusal]
                                  : [],
                            )
                          : [],
                      )
                      .join("\n");
                }
              }
              if (!completed || !text)
                send({
                  type: "error",
                  text: "완성된 답변을 받지 못했습니다. 질문은 기록되어 있습니다.",
                });
              else send({ type: "complete", text });
            } catch (error) {
              console.error(
                "Consultation stream failed",
                error instanceof GatewayError
                  ? { code: error.code, ids: error.ids }
                  : "Unexpected error",
              );
              send({
                type: "error",
                text:
                  error instanceof GatewayError && error.httpStatus === 402
                    ? "AI 이용 한도를 확인해 주세요."
                    : "AI 상담 연결이 끊겼습니다. 질문은 기록되어 있습니다.",
              });
            } finally {
              controller.close();
            }
          },
        });
        return new Response(stream, {
          headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
