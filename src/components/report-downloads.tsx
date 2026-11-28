import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClientReportExcelBlob, createClientReportPdfBlob, createClientReportWordBlob, clientReportFileName, type ClientReport } from "@/lib/client-report";
import { deliverFile } from "@/lib/file-download";
import { openPdfForPrint, RevisedReportFiles } from "@/components/revised-report-files";
import type { ReportSource } from "@/lib/report-files";

export function ReportDownloads({ report, source }: { report: ClientReport | null; source: ReportSource }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [prepared, setPrepared] = useState<{ blob: Blob; fileName: string } | null>(null);
  async function prepare(kind: "pdf" | "xlsx" | "docx") {
    if (!report) return;
    setBusy(true); setError(""); setPrepared(null);
    try {
      const blob = kind === "pdf" ? await createClientReportPdfBlob(report) : kind === "docx" ? await createClientReportWordBlob(report) : await createClientReportExcelBlob(report);
      setPrepared({ blob, fileName: clientReportFileName(report, kind) });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "보고서를 만들지 못했습니다."); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 border-t border-border pt-5" aria-label="보고서 파일 관리"><h3 className="text-xl font-bold">보고서 내려받기·인쇄</h3><p className="text-muted-foreground">저장된 분석과 코멘트를 내려받습니다. Word 파일은 Microsoft Word에서 내용을 수정한 뒤 ‘다른 이름으로 저장’에서 PDF를 선택할 수 있습니다.</p>{!report && <p>먼저 분석 내용을 저장하고 확정해 주세요.</p>}<div className="flex flex-wrap gap-3"><Button variant="outline" disabled={!report || busy} onClick={() => void prepare("pdf")}><FileText /> PDF 준비</Button><Button variant="outline" disabled={!report || busy} onClick={() => void prepare("docx")}><FileText /> Word 수정용 파일 준비</Button><Button variant="outline" disabled={!report || busy} onClick={() => void prepare("xlsx")}><FileSpreadsheet /> 엑셀 준비</Button></div>{busy && <p role="status">보고서를 만들고 있어요…</p>}{prepared && <div className="space-y-3"><p className="break-all">{prepared.fileName}</p><div className="flex flex-wrap gap-3"><Button onClick={() => void deliverFile(prepared.blob, prepared.fileName)}><Download /> {prepared.fileName.endsWith(".pdf") ? "PDF 파일 저장" : prepared.fileName.endsWith(".docx") ? "Word 파일 저장" : "엑셀 파일 저장"}</Button>{prepared.fileName.endsWith(".pdf") && <Button variant="outline" onClick={() => { try { openPdfForPrint(prepared.blob); } catch (cause) { setError(cause instanceof Error ? cause.message : "인쇄할 수 없습니다."); } }}><Printer /> PDF 인쇄</Button>}</div></div>}{error && <p role="alert" className="text-destructive">{error}</p>}<RevisedReportFiles source={source} /></section>;
}