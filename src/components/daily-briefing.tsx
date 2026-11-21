import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw } from "lucide-react";
import { getDailyBriefing } from "@/lib/daily-briefings.functions";
import { useBusinessState } from "./business-state";
import { Button } from "@/components/ui/button";
import { MessageResponse } from "@/components/ai-elements/message";

export function DailyBriefing() {
  const { user } = useBusinessState();
  const get = useServerFn(getDailyBriefing);
  const cache = useQueryClient();
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState("");
  const queryKey = ["member", "daily-briefing", user?.id];
  const query = useQuery({
    queryKey,
    queryFn: () => get({ data: { regenerate: false } }),
    enabled: Boolean(user),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => (query.state.data?.status === "generating" ? 2000 : false),
    retry: false,
  });

  async function regenerate() {
    setRegenerating(true);
    setError("");
    try {
      const result = await get({ data: { regenerate: true } });
      cache.setQueryData(queryKey, result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "브리핑을 다시 만들지 못했습니다.");
    } finally {
      setRegenerating(false);
    }
  }

  if (!user) return null;
  const briefing = query.data;
  return (
    <section className="panel daily-briefing" aria-labelledby="daily-briefing-title">
      <div className="daily-briefing-heading">
        <div>
          <span className="eyebrow">새빛온케어 · 양평</span>
          <h2 id="daily-briefing-title">오늘의 브리핑</h2>
          <p>매일 한 번 생성하고 저장하며, 다시 들어와도 같은 내용을 보여드려요.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={regenerate}
          disabled={regenerating || briefing?.status === "generating"}
        >
          <RefreshCw className={regenerating ? "animate-spin" : ""} />
          다시 만들기
        </Button>
      </div>
      {query.isLoading || briefing?.status === "generating" ? (
        <p className="briefing-status" role="status">
          사장님의 오늘 자료를 살펴 브리핑을 준비하고 있어요…
        </p>
      ) : briefing?.content ? (
        <div className="briefing-message">
          <span className="consultation-label">AI 경영비서 · {briefing.date}</span>
          <MessageResponse>{briefing.content}</MessageResponse>
          <small>{briefing.cached ? "저장된 오늘 브리핑" : "새로 작성한 오늘 브리핑"}</small>
        </div>
      ) : query.error ? (
        <p className="form-error" role="alert">
          {query.error instanceof Error ? query.error.message : "브리핑을 불러오지 못했습니다."}
        </p>
      ) : null}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
