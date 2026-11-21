import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Upload } from "lucide-react";
import { useBusinessState } from "@/components/business-state";
import { getAttachmentUrl } from "@/lib/applications.functions";
import { getApplication, listClients, updateApplicationStatus } from "@/lib/clients.functions";
import { clientTabs, displayName, NO_DATA_MESSAGE, STATUSES, type AnalysisView, type Status } from "@/lib/clients";

const big = "text-[17px] leading-relaxed";
const btn = "min-h-12 rounded-xl px-5 text-[17px] font-bold disabled:opacity-40";

export function useClients() {
  const list = useServerFn(listClients);
  const { isOperator } = useBusinessState();
  return useQuery({ queryKey: ["member", "clients"], queryFn: () => list(), enabled: isOperator });
}

export function StatusSelect({ id, value }: { id: string; value: string }) {
  const update = useServerFn(updateApplicationStatus);
  const cache = useQueryClient();
  return (
    <select
      aria-label="상태"
      className={`${big} min-h-12 rounded-xl border-2 border-border bg-card px-3 font-semibold`}
      value={value}
      onClick={(e) => e.stopPropagation()}
      onChange={async (e) => {
        await update({ data: { applicationId: id, status: e.target.value as Status } });
        await cache.invalidateQueries({ queryKey: ["member", "clients"] });
        await cache.invalidateQueries({ queryKey: ["member", "application", id] });
      }}
    >
      {STATUSES.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

/** Top-of-screen picker on the four analysis screens. */
export function ClientPicker() {
  const { clientId, setClientId, isOperator } = useBusinessState();
  const clients = useClients();
  if (!isOperator) return null;
  return (
    <label className={`panel mb-4 p-4 flex flex-wrap items-center gap-3 ${big}`}>
      <span className="font-bold">업체 선택</span>
      <select
        className={`${big} min-h-12 min-w-64 flex-1 rounded-xl border-2 border-border bg-card px-3`}
        value={clientId ?? ""}
        onChange={(e) => setClientId(e.target.value || null)}
      >
        <option value="">내 가게</option>
        {(clients.data ?? []).map((c) => (
          <option key={c.id} value={c.id}>{displayName(c)} · {c.industry || "업종 미입력"}</option>
        ))}
      </select>
      {clientId && <Link to="/admin/applications/$id" params={{ id: clientId }} className="font-semibold text-primary underline">업체 상세 보기</Link>}
    </label>
  );
}

function Files({ value, onAnalyze, importing }: { value: unknown; onAnalyze: (path: string, name: string) => void; importing: boolean }) {
  const open = useServerFn(getAttachmentUrl);
  const files = Array.isArray(value) ? (value as { name: string; path: string; size: number }[]) : [];
  if (!files.length) return <p className={big}>올린 자료가 없어요.</p>;
  return (
    <ul className="space-y-2">
      {files.map((f) => (
        <li key={f.path} className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-border bg-card p-3">
          <button type="button" className={`${big} flex-1 text-left text-primary underline`} onClick={async () => {
            const w = window.open("", "_blank");
            try { const { url } = await open({ data: { path: f.path } }); if (w) w.location.href = url; }
            catch { w?.close(); alert("파일을 열지 못했습니다."); }
          }}>{f.name}</button>
          {/\.(xlsx|xls|csv)$/i.test(f.name) && (
            <button type="button" disabled={importing} className={`${btn} bg-primary text-primary-foreground`} onClick={() => onAnalyze(f.path, f.name)}>이 자료로 분석하기</button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ClientDetailHeader({ applicationId, tab, setTab, hasData, importFile, importing, importError }: {
  applicationId: string;
  tab: AnalysisView | null;
  setTab: (t: AnalysisView) => void;
  hasData: boolean;
  importFile: (file: File, kind?: "sales" | "inventory") => Promise<void>;
  importing: boolean;
  importError: string;
}) {
  const get = useServerFn(getApplication);
  const openUrl = useServerFn(getAttachmentUrl);
  const q = useQuery({ queryKey: ["member", "application", applicationId], queryFn: () => get({ data: { applicationId } }) });
  const r = q.data;
  const tabs = clientTabs(r?.areas ?? []);
  useEffect(() => {
    if (tabs[0] && (!tab || !tabs.some((t) => t.view === tab))) setTab(tabs[0].view);
  }, [tabs, tab, setTab]);
  if (q.isLoading) return <p className={big}>불러오는 중…</p>;
  if (q.error || !r) return <p className={`${big} text-destructive`}>업체 정보를 불러오지 못했습니다.</p>;
  async function analyze(path: string, name: string) {
    const { url } = await openUrl({ data: { path } });
    const blob = await (await fetch(url)).blob();
    await importFile(new File([blob], name), "sales");
  }
  const pick = (kind: "sales" | "inventory") => (
    <label className={`${btn} inline-flex cursor-pointer items-center gap-2 ${kind === "sales" ? "bg-primary text-primary-foreground" : "border-2 border-border bg-card"}`}>
      <Upload /> {kind === "sales" ? "매출 엑셀 올리기" : "재고 엑셀 올리기"}
      <input type="file" className="sr-only" accept=".xlsx,.xls,.csv" disabled={importing} onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f, kind); e.target.value = ""; }} />
    </label>
  );
  const info: [string, string][] = [
    ["업체명", displayName(r)], ["구분", r.applicant_type], ["이름", r.name], ["연락처", r.phone],
    ["업종", r.industry || "-"], ["고민", r.concern || "-"],
    ["희망 일정", r.preferred_date ? `${r.preferred_date} ${r.preferred_slot ?? ""}` : "-"],
    ["신청일", format(new Date(r.created_at), "yyyy-MM-dd")],
  ];
  return (
    <div className={`mb-6 space-y-5 ${big}`}>
      <Link to="/admin/applications" className="font-semibold text-primary underline">← 업체 목록</Link>
      <section className="panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[24px] font-bold">{displayName(r)}</h2>
          <StatusSelect id={r.id} value={r.status} />
        </div>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {info.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-20 shrink-0 font-bold">{k}</dt><dd className="break-all">{v}</dd></div>)}
          <div className="flex gap-3 sm:col-span-2"><dt className="w-20 shrink-0 font-bold">신청 분야</dt><dd>{r.areas.join(", ")}</dd></div>
        </dl>
      </section>
      <section className="panel space-y-3 p-5">
        <h3 className="text-[20px] font-bold">올린 자료</h3>
        <Files value={r.attachments} onAnalyze={(p, n) => void analyze(p, n)} importing={importing} />
      </section>
      <section className="panel space-y-3 p-5">
        <h3 className="text-[20px] font-bold">분석 자료</h3>
        {!hasData && <p className="rounded-xl bg-secondary p-4 font-semibold">{NO_DATA_MESSAGE}</p>}
        <div className="flex flex-wrap gap-3">{pick("sales")}{pick("inventory")}</div>
        {importing && <p role="status">자료를 읽고 있어요…</p>}
        {importError && <p className="text-destructive">{importError}</p>}
      </section>
      <div role="tablist" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.view} role="tab" aria-selected={tab === t.view} onClick={() => setTab(t.view)}
            className={`${btn} border-2 ${tab === t.view ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{t.label}</button>
        ))}
      </div>
    </div>
  );
}
