import { useState, useRef, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { getConsultations, saveConsultation } from "@/lib/consultations.functions";
import { supabase } from "@/integrations/supabase/client";
import { useBusinessState } from "./business-context";
import { Button } from "@/components/ui/button";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Leaf, ArrowUpRight, BookOpen, ClipboardCheck, MessageCircle, Save } from "lucide-react";
import { DailyBriefing } from "./daily-briefing";
import { redactPersonalInfo } from "@/lib/privacy";
type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  parts: { type: "text"; text: string }[];
  topic: string;
  createdAt: string;
};
export function ConsultationChat({
  topic,
  onLogin,
}: {
  topic: "startup" | "business" | "customer";
  onLogin: () => void;
}) {
  const { user, isOperator } = useBusinessState();
  const get = useServerFn(getConsultations);
  const save = useServerFn(saveConsultation);
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["member", "consultations", user?.id],
    queryFn: () => get(),
    enabled: Boolean(user),
    retry: false,
  });
  const [input, setInput] = useState("");
  const [draft, setDraft] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [error, setError] = useState("");
  const [unsaved, setUnsaved] = useState<ChatMessage | null>(null);
  const abort = useRef<AbortController | null>(null);
  const textarea = useRef<HTMLTextAreaElement | null>(null);
  const owner = useRef(user?.id);
  owner.current = user?.id;
  useEffect(() => {
    setDraft([]);
    setUnsaved(null);
    setStatus("ready");
    return () => abort.current?.abort();
  }, [user?.id]);
  function append(row: ChatMessage) {
    cache.setQueryData<ChatMessage[]>(["member", "consultations", user?.id], (previous) => [
      ...(previous ?? []).filter((m) => m.id !== row.id),
      row,
    ]);
  }
  async function retrySave() {
    if (!unsaved) return;
    try {
      const row = await save({
        data: {
          id: unsaved.id,
          role: "assistant",
          text: unsaved.parts.map((p) => p.text).join(""),
          topic,
        },
      });
      append(row);
      setDraft([]);
      setUnsaved(null);
      setError("");
    } catch {
      setError("상담 저장을 완료하지 못했습니다. 답변을 보존한 상태로 다시 저장해 주세요.");
    }
  }
  async function send(text: string) {
    const question = redactPersonalInfo(text.trim());
    if (!question || status === "submitted" || status === "streaming") return;
    if (!user) {
      onLogin();
      return;
    }
    const userId = user.id;
    const id = crypto.randomUUID();
    const optimistic: ChatMessage = {
      id,
      role: "user",
      parts: [{ type: "text", text: question }],
      topic,
      createdAt: new Date().toISOString(),
    };
    setDraft([optimistic]);
    setStatus("submitted");
    setError("");
    setInput("");
    textarea.current?.focus();
    const controller = new AbortController();
    abort.current = controller;
    try {
      const saved = await save({ data: { id, role: "user", text: question, topic } });
      if (owner.current !== userId) return;
      append(saved);
      const assistantId = crypto.randomUUID();
      let answer = "";
      setDraft([
        {
          id: assistantId,
          role: "assistant",
          parts: [{ type: "text", text: "" }],
          topic,
          createdAt: new Date().toISOString(),
        },
      ]);
      const session = await supabase.auth.getSession();
      if (!session.data.session) throw new Error("로그인이 만료되었습니다. 다시 로그인해 주세요.");
      const response = await fetch("/api/public/consultation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.data.session.access_token}`,
        },
        body: JSON.stringify({
          question,
          topic,
          history: (query.data ?? []).filter(row => row.topic === topic)
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.parts.map((p) => p.text).join("") })),
        }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error("AI 상담에 연결하지 못했습니다.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let complete = false;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";
        for (const frame of frames) {
          const line = frame.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          const event: { type: string; text: string } = JSON.parse(line.slice(6));
          if (event.type === "error") throw new Error(event.text);
          if (event.type === "delta") {
            answer += event.text;
            setStatus("streaming");
            if (owner.current === userId)
              setDraft([
                {
                  id: assistantId,
                  role: "assistant",
                  parts: [{ type: "text", text: redactPersonalInfo(answer) }],
                  topic,
                  createdAt: new Date().toISOString(),
                },
              ]);
          }
          if (event.type === "complete") {
            answer = redactPersonalInfo(event.text);
            complete = true;
          }
        }
      }
      if (!complete) throw new Error("답변이 중단되었습니다.");
      if (owner.current !== userId) return;
      const final: ChatMessage = {
        id: assistantId,
        role: "assistant",
        parts: [{ type: "text", text: answer }],
        topic,
        createdAt: new Date().toISOString(),
      };
      setDraft([final]);
      try {
        const row = await save({
          data: { id: assistantId, role: "assistant", text: answer, topic },
        });
        if (owner.current === userId) {
          append(row);
          setDraft([]);
        }
      } catch {
        setUnsaved(final);
        setError("답변은 생성되었지만 기록에 저장하지 못했습니다. 다시 저장해 주세요.");
      }
      setStatus("ready");
    } catch (e) {
      if (owner.current !== userId) return;
      setStatus("error");
      setInput(question);
      setError(
        controller.signal.aborted
          ? "상담 생성을 중지했습니다. 완료되지 않은 답변은 저장되지 않습니다."
          : e instanceof Error
            ? e.message
            : "상담에 연결하지 못했습니다.",
      );
    } finally {
      if (owner.current === userId) textarea.current?.focus();
    }
  }
  const prompts =
    topic === "startup"
      ? [
          "양평에서 예비창업자를 위한 경영 상담을 시작하려는데, 첫 주에 무엇부터 준비할까요?",
          "월 고정비가 150만 원이면 상담 가격과 목표 건수를 어떻게 계산할까요?",
          "디지털 도구가 익숙하지 않은 자영업자에게 홍보 서비스를 어떻게 설명할까요?",
          "창업 지원사업을 비교할 때 어떤 자격 조건을 먼저 확인할까요?",
        ]
      : topic === "customer" ? ["매출은 늘었는데 남는 돈이 적어요. 무엇을 확인할까요?", "재고가 남아 고민이에요. 어디서부터 정리할까요?", "처음 가게를 열기 전에 무엇을 준비할까요?"] : ["이번 주 뭘 준비할까?", "지난달과 비교해줘", "비 온 날 매출은?"];
  return (
    <div className="chat-layout">
      <div className="chat-intro">
        <span className="brand-icon">
          <Leaf size={25} />
        </span>
        <h2>
          {topic === "startup"
            ? "사장님의 첫 시작을 응원해요."
            : "사장님, 오늘은 무엇이 궁금하세요?"}
        </h2>
        <p>운영과 창업 고민을 한 대화로 기록하고, 언제든 다시 읽어보세요.</p>
      </div>
      {!user && (
        <Button className="w-full mb-5" onClick={onLogin}>
          로그인하고 상담 기록 시작하기
        </Button>
      )}
      {topic === "startup" && (
        <section className="startup-consult-guide" aria-label="창업 상담 안내">
          <div>
            <MessageCircle />
            <strong>실제 창업 질문</strong>
            <span>준비 순서와 계산 기준으로 답변</span>
          </div>
          <div>
            <ClipboardCheck />
            <strong>근거 있는 답변</strong>
            <span>없는 기록은 추정하지 않음</span>
          </div>
          <div>
            <Save />
            <strong>대화 자동 저장</strong>
            <span>다시 들어와도 이어서 확인</span>
          </div>
        </section>
      )}
      {topic === "business" && isOperator && (
        <DailyBriefing
          onAsk={() => {
            textarea.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            textarea.current?.focus({ preventScroll: true });
          }}
        />
      )}
      <div className="prompt-grid">
        {prompts.map((t) => (
          <Button
            key={t}
            variant="outline"
            disabled={status === "streaming" || status === "submitted"}
            onClick={() => send(t)}
          >
            <Leaf className="text-primary" />
            {t}
            <ArrowUpRight className="ml-auto" />
          </Button>
        ))}
      </div>
      {query.isLoading && user && <p className="format-note">상담 기록을 불러오고 있어요…</p>}
      {query.error && (
        <p className="form-error">
          상담 기록을 불러오지 못했습니다.{" "}
          <Button variant="link" onClick={() => query.refetch()}>
            다시 불러오기
          </Button>
        </p>
      )}
      <Conversation className="consultation-transcript">
        <ConversationContent>
          {[...(query.data ?? []).filter(row => row.topic === topic), ...draft].map((m) => (
            <Message key={m.id} from={m.role}>
              <MessageContent
                className={m.role === "user" ? "consultation-user" : "consultation-answer"}
              >
                <span className="consultation-label">
                  {m.role === "user" ? "사장님" : "AI 경영비서"} ·{" "}
                  {new Date(m.createdAt).toLocaleDateString("ko-KR")}
                </span>
                {m.parts.map((p, i) => (
                  <MessageResponse key={i}>{p.text}</MessageResponse>
                ))}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && (
            <p className="text-xs text-muted-foreground" role="status">
              경영비서가 답변을 준비하고 있어요…
            </p>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {unsaved && (
        <Button variant="outline" onClick={retrySave}>
          완성된 답변 다시 저장
        </Button>
      )}
      <PromptInput onSubmit={({ text }) => send(text)} className="consultation-composer">
        <PromptInputTextarea
          ref={textarea}
          autoFocus
          aria-label="경영비서에게 질문"
          placeholder="사장님의 고민을 편하게 말씀해 주세요."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
        />
        <PromptInputFooter className="justify-end">
          <PromptInputSubmit
            aria-label={
              status === "submitted" || status === "streaming" ? "상담 중지" : "질문 보내기"
            }
            status={status}
            onStop={() => abort.current?.abort()}
            disabled={!input.trim() && status !== "submitted" && status !== "streaming"}
          />
        </PromptInputFooter>
      </PromptInput>
      <p className="chat-disclaimer">
        개인정보를 입력하지 마세요. 중요한 결정은 사장님이 확인해 주세요.
      </p>
    </div>
  );
}
export function ConsultationHistory() {
  const { user, isOperator } = useBusinessState();
  const get = useServerFn(getConsultations);
  const query = useQuery({
    queryKey: ["member", "consultations", user?.id],
    queryFn: () => get(),
    enabled: Boolean(user),
    retry: false,
  });
  const rows = (query.data ?? []).filter((r) => r.role === "user");
  return (
    <section className="panel mt-5">
      <div className="panel-header">
        <h2 className="flex items-center gap-2">
          <BookOpen size={17} />
          상담 기록
        </h2>
        <Button variant="link" asChild>
          <Link to="/startup">
            전체 대화 읽기 <ArrowUpRight />
          </Link>
        </Button>
      </div>
      {!user ? (
        <p className="empty-state">로그인 후 내 상담 기록을 확인할 수 있습니다.</p>
      ) : query.isLoading ? (
        <p className="empty-state">상담 기록을 불러오는 중…</p>
      ) : query.error ? (
        <p className="empty-state">상담 기록을 불러오지 못했습니다.</p>
      ) : rows.length ? (
        rows
          .slice(-5)
          .reverse()
          .map((row) => (
            <Link className="history-row" to="/startup" key={row.id}>
              <span>
                {row.parts
                  .map((p) => p.text)
                  .join("")
                  .slice(0, 110)}
              </span>
              <small>{new Date(row.createdAt).toLocaleDateString("ko-KR")}</small>
            </Link>
          ))
      ) : (
        <p className="empty-state">저장된 상담이 없습니다.</p>
      )}
    </section>
  );
}
