import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Upload } from "lucide-react";
import { useBusinessState } from "@/components/business-context";
import { FilePicker } from "@/components/file-picker";
import { ConsentRecord } from "@/components/consent-record";
import { ScheduleEditor } from "@/components/consultation-schedule";
import { InitialAnalysisAreas } from "@/components/initial-analysis-areas";
import { supabase } from "@/integrations/supabase/client";
import {
  createOperatorUploadUrls,
  getAttachmentUrl,
  saveOperatorAttachments,
} from "@/lib/applications.functions";
import { getApplication, listClients, reviewApplication } from "@/lib/clients.functions";
import {
  canAnalyze,
  clientTabs,
  DEFAULT_MATERIAL_REQUEST,
  displayName,
  NO_DATA_MESSAGE,
  type AnalysisView,
} from "@/lib/clients";

const big = "text-[17px] leading-relaxed";
const btn = "min-h-12 rounded-xl px-5 text-[17px] font-bold disabled:opacity-40";

export function useClients() {
  const list = useServerFn(listClients);
  const { isOperator } = useBusinessState();
  return useQuery({ queryKey: ["member", "clients"], queryFn: () => list(), enabled: isOperator });
}

export function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={`${big} inline-flex min-h-10 items-center rounded-xl border-2 border-border bg-secondary px-4 font-bold`}
    >
      {value}
    </span>
  );
}

function ApplicationReview({ id }: { id: string }) {
  const review = useServerFn(reviewApplication);
  const cache = useQueryClient();
  const [requestMessage, setRequestMessage] = useState(DEFAULT_MATERIAL_REQUEST);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState("");
  async function send(action: "approve" | "reject") {
    setBusy(action);
    setError("");
    try {
      await review({
        data: {
          applicationId: id,
          action,
          message: action === "approve" ? requestMessage : reason,
        },
      });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["member", "application", id] }),
        cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
        cache.invalidateQueries({ queryKey: ["member", "clients"] }),
      ]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "신청 상태를 바꾸지 못했습니다.");
    } finally {
      setBusy(null);
    }
  }
  return (
    <section className="panel space-y-5 p-5" aria-label="신청 검토">
      <h3 className="text-[20px] font-bold">신청 검토</h3>
      <label className="block space-y-2">
        <span className="font-bold">승인 후 신청자에게 보여 줄 자료 요청 메시지</span>
        <textarea
          aria-label="자료 요청 메시지"
          className="min-h-24 w-full rounded-xl border-2 border-border bg-card p-4 text-[17px]"
          value={requestMessage}
          maxLength={1000}
          onChange={(e) => setRequestMessage(e.target.value)}
        />
      </label>
      <button
        type="button"
        className={`${btn} bg-primary text-primary-foreground`}
        disabled={busy !== null}
        onClick={() => void send("approve")}
      >
        {busy === "approve" ? "승인 중…" : "승인하고 자료 요청하기"}
      </button>
      <div className="border-t-2 border-border pt-5">
        <label className="block space-y-2">
          <span className="font-bold">거부 사유 (거부할 때 필수)</span>
          <textarea
            aria-label="거부 사유"
            className="min-h-24 w-full rounded-xl border-2 border-border bg-card p-4 text-[17px]"
            value={reason}
            maxLength={1000}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <button
          type="button"
          className={`${btn} mt-3 border-2 border-border bg-card`}
          disabled={busy !== null || !reason.trim()}
          onClick={() => void send("reject")}
        >
          {busy === "reject" ? "거부 중…" : "거부하기"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}

function OperatorFileUpload({ applicationId }: { applicationId: string }) {
  const getSlots = useServerFn(createOperatorUploadUrls);
  const save = useServerFn(saveOperatorAttachments);
  const cache = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload() {
    setBusy(true);
    setError("");
    try {
      const { uploadId, slots } = await getSlots({
        data: { applicationId, files: files.map((file) => ({ name: file.name, size: file.size })) },
      });
      for (const [index, slot] of slots.entries()) {
        const { error: uploadError } = await supabase.storage
          .from("application-files")
          .uploadToSignedUrl(slot.path, slot.token, files[index]!);
        if (uploadError) throw uploadError;
      }
      await save({
        data: {
          applicationId,
          uploadId,
          files: slots.map(({ name, path, size }) => ({ name, path, size })),
        },
      });
      setFiles([]);
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["member", "application", applicationId] }),
        cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
        cache.invalidateQueries({ queryKey: ["member", "clients"] }),
      ]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "자료를 올리지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-3">
      <FilePicker
        files={files}
        setFiles={setFiles}
        note="카톡 등으로 따로 받은 자료를 대신 올리면 자료 접수 상태로 바뀝니다."
      />
      <button
        type="button"
        className={`${btn} bg-warm text-warm-foreground`}
        disabled={!files.length || busy}
        onClick={() => void upload()}
      >
        {busy ? "자료 올리는 중…" : "자료 접수하기"}
      </button>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Top-of-screen picker on the four analysis screens. */
export function ClientPicker() {
  const { clientId, setClientId, isOperator } = useBusinessState();
  const clients = useClients();
  if (!isOperator) return null;
  const selected = (clients.data ?? []).find((c) => c.id === clientId);
  return (
    <>
    {selected && <p className={`mb-2 font-bold ${big}`} data-testid="selected-client-name">분석 중인 업체: {displayName(selected)}</p>}
    <label className={`panel mb-4 p-4 flex flex-wrap items-center gap-3 ${big}`}>
      <span className="font-bold">업체 선택</span>
      <select
        className={`${big} min-h-12 min-w-64 flex-1 rounded-xl border-2 border-border bg-card px-3`}
        value={clientId ?? ""}
        onChange={(e) => setClientId(e.target.value || null)}
      >
        <option value="">내 가게</option>
        {(clients.data ?? []).map((c) => (
          <option key={c.id} value={c.id}>
            {displayName(c)} · {c.industry || "업종 미입력"}
          </option>
        ))}
      </select>
      {clientId && (
        <Link
          to="/admin/applications/$id"
          params={{ id: clientId }}
          className="font-semibold text-primary underline"
        >
          업체 상세 보기
        </Link>
      )}
    </label>
    </>
  );
}

function Files({
  applicationId,
  value,
  onAnalyze,
  importing,
  analyzable,
}: {
  applicationId: string;
  value: unknown;
  onAnalyze: (path: string, name: string) => void;
  importing: boolean;
  analyzable: boolean;
}) {
  const open = useServerFn(getAttachmentUrl);
  const files = Array.isArray(value)
    ? (value as { name: string; path: string; size: number }[])
    : [];
  if (!files.length) return <p className={big}>올린 자료가 없어요.</p>;
  return (
    <ul className="space-y-2">
      {files.map((f) => (
        <li
          key={f.path}
          className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-border bg-card p-3"
        >
          <button
            type="button"
            className={`${big} flex-1 text-left text-primary underline`}
            onClick={async () => {
              const w = window.open("", "_blank");
              try {
                const { url } = await open({ data: { applicationId, path: f.path } });
                if (w) w.location.href = url;
              } catch {
                w?.close();
                alert("파일을 열지 못했습니다.");
              }
            }}
          >
            {f.name}
          </button>
          {analyzable && /\.(xlsx|xls|csv)$/i.test(f.name) && (
            <button
              type="button"
              disabled={importing}
              className={`${btn} bg-primary text-primary-foreground`}
              onClick={() => onAnalyze(f.path, f.name)}
            >
              이 자료로 분석하기
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ClientDetailHeader({
  applicationId,
  tab,
  setTab,
  hasData,
  importFile,
  importing,
  importError,
}: {
  applicationId: string;
  tab: AnalysisView | null;
  setTab: (t: AnalysisView | null) => void;
  hasData: boolean;
  importFile: (file: File, kind?: "sales" | "inventory") => Promise<void>;
  importing: boolean;
  importError: string;
}) {
  const { setClientId } = useBusinessState();
  const get = useServerFn(getApplication);
  const openUrl = useServerFn(getAttachmentUrl);
  const q = useQuery({
    queryKey: ["member", "application", applicationId],
    queryFn: () => get({ data: { applicationId } }),
  });
  const r = q.data;
  const analyzable = r ? canAnalyze(r.status) : false;
  const tabs = analyzable ? clientTabs(r?.areas ?? []) : [];
  useEffect(() => {
    if (tabs[0] && (!tab || !tabs.some((t) => t.view === tab))) setTab(tabs[0].view);
    else if (!tabs.length && tab) setTab(null);
  }, [tabs, tab, setTab]);
  if (q.isLoading) return <p className={big}>불러오는 중…</p>;
  if (q.error || !r)
    return <p className={`${big} text-destructive`}>업체 정보를 불러오지 못했습니다.</p>;
  async function analyze(path: string, name: string) {
    const { url } = await openUrl({ data: { applicationId, path } });
    const blob = await (await fetch(url)).blob();
    await importFile(new File([blob], name), "sales");
  }
  const pick = (kind: "sales" | "inventory") => (
    <label
      className={`${btn} inline-flex cursor-pointer items-center gap-2 ${kind === "sales" ? "bg-primary text-primary-foreground" : "border-2 border-border bg-card"}`}
    >
      <Upload /> {kind === "sales" ? "매출 엑셀 올리기" : "재고 엑셀 올리기"}
      <input
        type="file"
        className="sr-only"
        accept=".xlsx,.xls,.csv"
        disabled={importing}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void importFile(f, kind);
          e.target.value = "";
        }}
      />
    </label>
  );
  const info: [string, string][] = [
    ["업체명", displayName(r)],
    ["고객 유형", r.applicant_type],
    ["이름", r.name],
    ["연락처", r.phone],
    ["업종", r.industry || "-"],
    ["고민", r.concern || "-"],
    ["상담 목적", r.consultation_purpose || "-"],
    ["상담 방식", r.consult_method || "담당자와 조율"],
    ["희망 일정 (미확정)", r.preferred_schedule_text || [r.preferred_date, r.preferred_slot].filter(Boolean).join(" ") || "담당자와 조율"],
    ["신청일", format(new Date(r.created_at), "yyyy-MM-dd")],
  ];
  return (
    <div className={`mb-6 space-y-5 ${big}`}>
      <Link to="/admin/applications" className="font-semibold text-primary underline">
        ← 업체 목록
      </Link>
      <section className="panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[24px] font-bold">{displayName(r)}</h2>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge value={r.status} />
            <Link
              to="/dashboard"
              search={{ client: r.id }}
              onClick={() => setClientId(r.id)}
              className={`${btn} inline-flex items-center bg-primary text-primary-foreground`}
            >
              이 업체 분석하기
            </Link>
          </div>
        </div>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {info.map(([k, v]) => (
            <div key={k} className="flex gap-3">
              <dt className="w-32 shrink-0 font-bold">{k}</dt>
              <dd className="break-all">{v}</dd>
            </div>
          ))}
          <div className="flex gap-3 sm:col-span-2">
            <dt className="w-32 shrink-0 font-bold">전문 분석 분야</dt>
            <dd>{r.areas.join(", ") || "상담 후 확인"}</dd>
          </div>
        </dl>
        <ConsentRecord value={r.consent_record} />
        {r.diagnosis_id && <details><summary className="font-bold">무료 기초 진단 답변</summary><dl className="dx-summary">{r.diagnosisSummary.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></details>}
      </section>
      {!r.areas.length && <InitialAnalysisAreas applicationId={r.id} />}
      {r.status === "승인 대기" && <ApplicationReview id={r.id} />}
      <ScheduleEditor key={r.id} applicationId={r.id} value={r.consultation_schedule} />
      {r.status === "자료 요청" && (
        <p className="rounded-xl bg-secondary p-4 font-semibold">
          신청자에게 보여 주는 메시지: {r.material_request_message}
        </p>
      )}
      {r.status === "거부" && (
        <p className="rounded-xl bg-secondary p-4 font-semibold">거부 사유: {r.rejection_reason}</p>
      )}
      <section className="panel space-y-3 p-5">
        <h3 className="text-[20px] font-bold">올린 자료</h3>
        <Files
          applicationId={r.id}
          value={r.attachments}
          onAnalyze={(p, n) => void analyze(p, n)}
          importing={importing}
          analyzable={analyzable}
        />
      </section>
      {(r.status === "자료 요청" || r.status === "자료 접수") && (
        <section className="panel space-y-3 p-5">
          <h3 className="text-[20px] font-bold">받은 자료 대신 올리기</h3>
          <OperatorFileUpload applicationId={r.id} />
        </section>
      )}
      {analyzable && (
        <section className="panel space-y-3 p-5">
          <h3 className="text-[20px] font-bold">분석 자료</h3>
          {!hasData && (
            <p className="rounded-xl bg-secondary p-4 font-semibold">{NO_DATA_MESSAGE}</p>
          )}
          <div className="flex flex-wrap gap-3">
            {pick("sales")}
            {pick("inventory")}
          </div>
          {importing && <p role="status">자료를 읽고 있어요…</p>}
          {importError && <p className="text-destructive">{importError}</p>}
        </section>
      )}
      <div role="tablist" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.view}
            role="tab"
            aria-selected={tab === t.view}
            onClick={() => setTab(t.view)}
            className={`${btn} border-2 ${tab === t.view ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
