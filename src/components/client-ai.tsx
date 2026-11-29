import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Sparkles, Send, FilePenLine, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { askClientAi } from "@/lib/client-ai.functions";
import { getApplication, getClientReview, saveClientReview } from "@/lib/clients.functions";
import { listApplications } from "@/lib/applications.functions";
import { useBusinessState } from "@/components/business-context";
import { displayName } from "@/lib/clients";

export function ClientAiPanel({
  applicationId,
  area,
  onApply,
}: {
  applicationId: string;
  area: string;
  onApply: (text: string) => void;
}) {
  const ask = useServerFn(askClientAi);
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function send(text: string) {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await ask({
        data: { applicationId, area, question: text, history: history.slice(-8) },
      });
      if (response.error) {
        setError(response.text);
        return;
      }
      setAnswer(response.text);
      setHistory((current) => [
        ...current,
        { role: "user", text },
        { role: "assistant", text: response.text },
      ]);
      setQuestion("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "AI 분석을 준비하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="space-y-4 border-y border-border py-6 text-[17px] leading-relaxed"
      aria-label="업체 AI 분석 보조"
    >
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Sparkles className="text-primary" />
        {area} · AI 분석 보조
      </h2>
      <div className="flex flex-wrap gap-2">
        {[
          "가장 먼저 개선할 문제와 근거를 알려 주세요",
          "실행할 일 2~3개와 사장님께 확인할 질문을 정리해 주세요",
        ].map((text) => (
          <Button
            key={text}
            variant="outline"
            className="h-auto min-h-12 whitespace-normal text-left"
            disabled={busy}
            onClick={() => {
              setQuestion(text);
              void send(text);
            }}
          >
            {text}
          </Button>
        ))}
      </div>
      {history.length > 0 && (
        <div className="max-h-96 space-y-4 overflow-y-auto" aria-label="업체 분석 대화">
          {history.map((row, index) => (
            <Message key={index} from={row.role}>
              <MessageContent>
                <MessageResponse>{row.text}</MessageResponse>
              </MessageContent>
            </Message>
          ))}
        </div>
      )}
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send(question);
        }}
      >
        <label className="block space-y-2">
          <span className="font-bold">이 업체에 대해 질문하기</span>
          <textarea
            aria-label="업체 분석 질문"
            className="min-h-24 w-full rounded-md border border-border bg-card p-3"
            maxLength={2000}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy || !question.trim()} className="min-h-12">
            <Send />
            {busy ? "분석 중…" : "AI에게 질문"}
          </Button>
          {answer && (
            <Button type="button" variant="outline" disabled={busy} onClick={() => onApply(answer)}>
              <FilePenLine />
              검토한 답변을 의견에 반영
            </Button>
          )}
        </div>
      </form>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}

function ClientAiWorkspace({ applicationId }: { applicationId: string }) {
  const getApp = useServerFn(getApplication);
  const getReview = useServerFn(getClientReview);
  const save = useServerFn(saveClientReview);
  const cache = useQueryClient();
  const app = useQuery({
    queryKey: ["member", "application", applicationId],
    queryFn: () => getApp({ data: { applicationId } }),
  });
  const review = useQuery({
    queryKey: ["member", "client-review", applicationId],
    queryFn: () => getReview({ data: { applicationId } }),
  });
  const [area, setArea] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const active = area || app.data?.areas[0] || "";
  async function saveDraft() {
    if (!review.data || !active) return;
    setBusy(true);
    setMessage("");
    try {
      await save({
        data: {
          applicationId,
          opinions: { ...review.data.opinions, [active]: draft },
          consultantComment: review.data.consultantComment,
        },
      });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["member", "client-review", applicationId] }),
        cache.invalidateQueries({ queryKey: ["member", "application", applicationId] }),
        cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
        cache.invalidateQueries({ queryKey: ["member", "clients"] }),
      ]);
      setMessage("분석 의견을 저장했습니다. 업체 상세에서 검토 후 분석을 확정해 주세요.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "저장하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }
  if (app.isPending || review.isPending) return <p>업체 정보를 확인하는 중…</p>;
  if (app.isError || review.isError)
    return (
      <p role="alert">
        업체 정보를 불러오지 못했습니다.{" "}
        <Button
          variant="link"
          onClick={() => {
            void app.refetch();
            void review.refetch();
          }}
        >
          다시 불러오기
        </Button>
      </p>
    );
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">
        {displayName(app.data)} · {app.data.industry || "업종 기록 없음"}
      </h2>
      <p>신청 고민: {app.data.concern || "기록 없음"}</p>
      <label className="flex flex-wrap items-center gap-3 font-bold">
        분석 분야
        <select
          aria-label="AI 분석 분야"
          className="min-h-12 rounded-md border border-border bg-card px-3"
          value={active}
          onChange={(event) => {
            setArea(event.target.value);
            setDraft("");
            setMessage("");
          }}
        >
          {app.data.areas.map((label) => (
            <option key={label}>{label}</option>
          ))}
        </select>
      </label>
      {active && (
        <ClientAiPanel
          key={`${applicationId}-${active}`}
          applicationId={applicationId}
          area={active}
          onApply={(text) => {
            setDraft(text);
            setMessage("초안을 반영했습니다. 검토 후 저장해 주세요.");
          }}
        />
      )}
      {draft && (
        <div className="space-y-3">
          <label className="block space-y-2 font-bold">
            {active} 분석 의견
            <textarea
              aria-label="AI 초안 검토"
              className="min-h-40 w-full rounded-md border border-border bg-card p-3 font-normal"
              value={draft}
              maxLength={5000}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <Button className="min-h-12" disabled={busy} onClick={() => void saveDraft()}>
            <Save />
            {busy ? "저장 중…" : "검토한 분석 의견 저장"}
          </Button>
        </div>
      )}
      {message && (
        <p role="status" className="text-primary">
          {message}
        </p>
      )}
      <Link
        to="/admin/applications/$id"
        params={{ id: applicationId }}
        className="font-bold text-primary underline"
      >
        업체 상세·리포트 확인
      </Link>
    </div>
  );
}

export function ClientAiAnalysis() {
  const { clientId, setClientId } = useBusinessState();
  const list = useServerFn(listApplications);
  const query = useQuery({ queryKey: ["member", "clients-all"], queryFn: () => list() });
  const clients = (query.data ?? []).filter((row) => row.kind === "consulting");
  const selected = clients.find((row) => row.id === clientId);
  return (
    <div className="space-y-6 text-[17px] leading-relaxed">
      <label className="block space-y-2 font-bold">
        분석할 업체
        <select
          aria-label="AI 분석 업체 선택"
          className="min-h-12 w-full rounded-md border border-border bg-card px-3"
          value={selected?.id ?? ""}
          onChange={(event) => setClientId(event.target.value || null)}
        >
          <option value="">업체를 선택해 주세요</option>
          {clients.map((row) => (
            <option key={row.id} value={row.id}>
              {displayName(row)} · {row.status}
            </option>
          ))}
        </select>
      </label>
      {query.isPending && <p>업체 목록을 불러오는 중…</p>}
      {query.isError && (
        <p role="alert">
          업체 목록을 불러오지 못했습니다.{" "}
          <Button variant="link" onClick={() => void query.refetch()}>
            다시 불러오기
          </Button>
        </p>
      )}
      {selected ? (
        <ClientAiWorkspace key={selected.id} applicationId={selected.id} />
      ) : (
        <p className="border-y border-border py-8 text-muted-foreground">
          업체를 선택하면 신청 고민과 제공된 자료를 함께 확인합니다.
        </p>
      )}
    </div>
  );
}
