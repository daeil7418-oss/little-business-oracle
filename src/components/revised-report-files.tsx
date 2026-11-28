import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileUp, Printer, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { deliverFile } from "@/lib/file-download";
import { hasPdfHeader, reportPdfProblem, type ReportSource } from "@/lib/report-files";
import { createReportUpload, getRevisedReport, getRevisedReportUrl, saveRevisedReport } from "@/lib/report-files.functions";

export function openPdfForPrint(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const tab = window.open(url, "_blank");
  if (!tab) { URL.revokeObjectURL(url); throw new Error("새 창이 차단되었습니다. PDF를 내려받아 열고 인쇄해 주세요."); }
  tab.addEventListener("load", () => { try { tab.print(); } catch { /* PDF viewer provides its own print control. */ } }, { once: true });
  setTimeout(() => URL.revokeObjectURL(url), 120_000);
}

export function RevisedReportFiles({ source }: { source: ReportSource }) {
  const read = useServerFn(getRevisedReport);
  const uploadSlot = useServerFn(createReportUpload);
  const save = useServerFn(saveRevisedReport);
  const getUrl = useServerFn(getRevisedReportUrl);
  const qc = useQueryClient();
  const queryKey = ["member", "revised-report", source.kind, source.id];
  const q = useQuery({ queryKey, queryFn: () => read({ data: source }) });
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{ path: string; name: string; size: number } | null>(null);
  const [ready, setReady] = useState<{ blob: Blob; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  function select(next: File | undefined) {
    setError(""); setMessage(""); setPendingUpload(null);
    if (!next) return;
    const problem = reportPdfProblem(next.name, next.size);
    if (problem) { setFile(null); setError(problem); return; }
    setFile(next);
  }
  async function upload() {
    if (!file && !pendingUpload) return;
    setBusy(true); setError(""); setMessage("");
    try {
      let uploaded = pendingUpload;
      if (!uploaded && file) {
        if (!hasPdfHeader(new Uint8Array(await file.slice(0, 5).arrayBuffer()))) throw new Error("올바른 PDF 파일이 아닙니다.");
        const slot = await uploadSlot({ data: { ...source, name: file.name, size: file.size } });
        const { error: uploadError } = await supabase.storage.from("application-files").uploadToSignedUrl(slot.path, slot.token, file, { contentType: "application/pdf" });
        if (uploadError) throw new Error("PDF를 올리지 못했습니다. 다시 시도해 주세요.");
        uploaded = { path: slot.path, name: file.name, size: file.size };
        setPendingUpload(uploaded);
      }
      if (!uploaded) return;
      await save({ data: { ...source, ...uploaded } });
      await qc.invalidateQueries({ queryKey });
      setReady(null); setFile(null); setPendingUpload(null); setMessage("수정본 PDF를 저장했습니다. 이 고객의 관리자 화면에서만 볼 수 있습니다.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "수정본을 저장하지 못했습니다."); }
    finally { setBusy(false); }
  }
  async function prepare() {
    setBusy(true); setError(""); setReady(null);
    try {
      const signed = await getUrl({ data: source });
      const response = await fetch(signed.url);
      if (!response.ok) throw new Error("수정본 PDF를 불러오지 못했습니다.");
      const blob = await response.blob();
      if (!hasPdfHeader(new Uint8Array(await blob.slice(0, 5).arrayBuffer()))) throw new Error("수정본 PDF를 확인하지 못했습니다.");
      setReady({ blob: new Blob([blob], { type: "application/pdf" }), name: signed.name });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "수정본을 불러오지 못했습니다."); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 border-t border-border pt-5" aria-label="수정본 PDF 관리"><h3 className="text-xl font-bold">수정본 PDF</h3><p className="text-muted-foreground">Word·Excel에서 내용을 수정하고 PDF로 저장한 파일을 올려 주세요. 기존 분석 내용은 유지되며, 가장 최근에 올린 PDF를 수정본으로 표시합니다.</p>
    {q.isPending ? <p>수정본을 확인하고 있어요…</p> : q.isError ? <p role="alert">수정본 정보를 불러오지 못했어요. <Button variant="link" onClick={() => void q.refetch()}>다시 확인</Button></p> : q.data ? <div className="space-y-2"><p className="break-all font-semibold">{q.data.name}</p><p className="text-muted-foreground">저장일 {new Date(q.data.uploadedAt).toLocaleString("ko-KR")}</p><div className="flex flex-wrap gap-3"><Button variant="outline" disabled={busy} onClick={() => void prepare()}><Download /> 저장된 PDF 준비</Button>{ready && <><Button onClick={() => void deliverFile(ready.blob, ready.name)}><Download /> 수정본 PDF 내려받기</Button><Button variant="outline" onClick={() => { try { openPdfForPrint(ready.blob); } catch (cause) { setError(cause instanceof Error ? cause.message : "인쇄할 수 없습니다."); } }}><Printer /> 수정본 인쇄</Button></>}</div></div> : <p className="text-muted-foreground">아직 저장된 수정본 PDF가 없습니다.</p>}
    <div className="space-y-3 border border-dashed border-border p-4" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!busy) select(e.dataTransfer.files[0]); }}><input ref={picker} type="file" accept=".pdf,application/pdf" className="sr-only" aria-label="수정본 PDF 선택" disabled={busy} onChange={e => { select(e.target.files?.[0]); e.target.value = ""; }} /><Button variant="outline" disabled={busy} onClick={() => picker.current?.click()}><FileUp /> 수정본 PDF 선택</Button><p>PDF를 끌어다 놓아도 됩니다. 최대 20MB.</p>{file && <p className="break-all">{file.name}</p>}<Button disabled={busy || (!file && !pendingUpload)} onClick={() => void upload()}><Save /> {busy ? "처리 중…" : pendingUpload ? "수정본 저장 다시 시도" : "수정본 PDF 업로드"}</Button></div>
    {error && <p role="alert" className="text-destructive">{error}</p>}{message && <p role="status" className="text-primary">{message}</p>}
  </section>;
}