import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Download, FileSpreadsheet, FileText, Save } from "lucide-react";
import {
  confirmClientReport,
  getApplication,
  getClientReview,
  saveClientReview,
} from "@/lib/clients.functions";
import { clientTabs, displayName, type AnalysisView } from "@/lib/clients";
import type { InventoryRow, Sale } from "@/lib/business";
import {
  clientReportFileName,
  createClientReportExcelBlob,
  createClientReportPdfBlob,
  defaultAnalysisOpinion,
  type ClientReport,
  type ReportArea,
} from "@/lib/client-report";
import { deliverFile } from "@/lib/file-download";

const big = "text-[17px] leading-relaxed";
const btn = "min-h-12 rounded-xl px-5 text-[17px] font-bold disabled:opacity-40";
const primaryBtn = `${btn} bg-primary text-primary-foreground`;
const ghostBtn = `${btn} border-2 border-border bg-card`;

type Prepared = { blob: Blob; fileName: string } | null;

export function ClientReportEditor({
  applicationId,
  currentArea,
  sales,
  inventory,
  loading,
}: {
  applicationId: string;
  currentArea: AnalysisView;
  sales: Sale[];
  inventory: InventoryRow[];
  loading: boolean;
}) {
  const cache = useQueryClient();
  const getReview = useServerFn(getClientReview);
  const saveReview = useServerFn(saveClientReview);
  const confirmReport = useServerFn(confirmClientReport);
  const getClient = useServerFn(getApplication);
  const review = useQuery({
    queryKey: ["member", "client-review", applicationId],
    queryFn: () => getReview({ data: { applicationId } }),
  });
  const application = useQuery({
    queryKey: ["member", "application", applicationId],
    queryFn: () => getClient({ data: { applicationId } }),
  });
  const [opinions, setOpinions] = useState<Record<string, string>>({});
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<"save" | "confirm" | "pdf" | "excel" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [prepared, setPrepared] = useState<Prepared>(null);
  const initialized = useRef(false);
  const defaults = useRef<Record<string, string>>({});
  const requestedAreas = application.data?.areas;
  const areas: ReportArea[] = useMemo(() => clientTabs(requestedAreas ?? []), [requestedAreas]);
  const active = areas.find((area) => area.view === currentArea) ?? areas[0];

  useEffect(() => {
    if (
      initialized.current ||
      loading ||
      !review.isSuccess ||
      !application.isSuccess ||
      !areas.length
    )
      return;
    const drafts = Object.fromEntries(
      areas.map((area) => [area.label, defaultAnalysisOpinion(area.view, sales, inventory)]),
    );
    defaults.current = drafts;
    setOpinions({ ...drafts, ...review.data.opinions });
    setComment(review.data.consultantComment);
    initialized.current = true;
  }, [application.isSuccess, areas, inventory, loading, review.data, review.isSuccess, sales]);

  useEffect(() => {
    if (!initialized.current || loading || !areas.length) return;
    const drafts = Object.fromEntries(
      areas.map((area) => [area.label, defaultAnalysisOpinion(area.view, sales, inventory)]),
    );
    setOpinions((current) => {
      let changed = false;
      const next = { ...current };
      for (const area of areas) {
        const saved = review.data?.opinions[area.label];
        const previousDefault = defaults.current[area.label];
        const nextDefault = drafts[area.label] ?? "";
        if (
          saved === undefined &&
          (!next[area.label] || next[area.label] === previousDefault) &&
          next[area.label] !== nextDefault
        ) {
          next[area.label] = nextDefault;
          changed = true;
        }
      }
      return changed ? next : current;
    });
    defaults.current = drafts;
  }, [areas, inventory, loading, review.data, sales]);

  async function invalidate() {
    await Promise.all([
      cache.invalidateQueries({ queryKey: ["member", "client-review", applicationId] }),
      cache.invalidateQueries({ queryKey: ["member", "application", applicationId] }),
      cache.invalidateQueries({ queryKey: ["member", "clients"] }),
      cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
    ]);
  }
  async function save() {
    await saveReview({ data: { applicationId, opinions, consultantComment: comment } });
  }
  function editOpinion(value: string) {
    if (!active) return;
    setOpinions((current) => ({ ...current, [active.label]: value }));
    setPrepared(null);
    setMessage("");
  }
  async function onSave() {
    setBusy("save");
    setError("");
    setMessage("");
    try {
      await save();
      await invalidate();
      setMessage("수정 내용을 저장했습니다. 리포트에 반영하려면 분석 확정을 눌러 주세요.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "수정 내용을 저장하지 못했습니다.");
    } finally {
      setBusy(null);
    }
  }
  async function onConfirm() {
    setBusy("confirm");
    setError("");
    setMessage("");
    try {
      await save();
      await confirmReport({ data: { applicationId } });
      await invalidate();
      setPrepared(null);
      setMessage("분석을 확정했습니다. 상태가 리포트 준비 완료로 바뀌었습니다.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "분석을 확정하지 못했습니다.");
      await invalidate();
    } finally {
      setBusy(null);
    }
  }
  function confirmedReport(): ClientReport {
    if (!application.data || !review.data?.confirmedAt)
      throw new Error("분석 확정 후 파일을 만들 수 있습니다.");
    return {
      businessName: displayName(application.data),
      industry: application.data.industry ?? "",
      confirmedAt: review.data.confirmedAt,
      areas: areas.map((area) => ({ label: area.label, opinion: opinions[area.label] ?? "" })),
      consultantComment: comment,
      sales,
      inventory,
    };
  }
  async function prepare(kind: "pdf" | "excel") {
    setBusy(kind);
    setError("");
    setMessage("");
    setPrepared(null);
    try {
      const report = confirmedReport();
      const blob =
        kind === "pdf"
          ? await createClientReportPdfBlob(report)
          : await createClientReportExcelBlob(report);
      setPrepared({
        blob,
        fileName: clientReportFileName(report, kind === "pdf" ? "pdf" : "xlsx"),
      });
      setMessage("파일이 준비되었습니다. 아래 저장 버튼을 눌러 주세요.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "리포트 파일을 만들지 못했습니다.");
    } finally {
      setBusy(null);
    }
  }

  if (!active) return null;
  const confirmedAt = review.data?.confirmedAt ?? null;
  return (
    <section className={`panel mt-5 space-y-5 p-5 ${big}`} aria-label="분석 의견과 리포트">
      <div>
        <h2 className="text-[22px] font-bold">분야별 AI 분석 의견</h2>
        <p className="mt-1 text-muted-foreground">
          현재 화면의 계산 결과로 만든 초안입니다. 내용을 직접 고친 뒤 저장할 수 있습니다.
        </p>
      </div>
      <label className="block space-y-2">
        <span className="font-bold">{active.label} 분석 의견</span>
        <textarea
          aria-label={`${active.label} 분석 의견`}
          className="min-h-36 w-full rounded-xl border-2 border-border bg-card p-4 text-[17px] leading-relaxed"
          value={opinions[active.label] ?? ""}
          onChange={(event) => editOpinion(event.target.value)}
          maxLength={5000}
          disabled={!initialized.current}
        />
      </label>
      <label className="block space-y-2">
        <span className="font-bold">컨설턴트 코멘트</span>
        <textarea
          className="min-h-32 w-full rounded-xl border-2 border-border bg-card p-4 text-[17px] leading-relaxed"
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            setPrepared(null);
            setMessage("");
          }}
          maxLength={10000}
          placeholder="사장님에게 전달할 설명과 다음 행동을 적어 주세요."
          disabled={!initialized.current}
        />
      </label>
      {review.isError && (
        <p role="alert" className="text-destructive">
          저장된 분석 의견을 불러오지 못했습니다.
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl bg-secondary p-4 font-semibold">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={ghostBtn}
          disabled={!initialized.current || busy !== null}
          onClick={() => void onSave()}
        >
          <Save className="mr-2 inline size-5" />
          {busy === "save" ? "저장 중…" : "수정 내용 저장"}
        </button>
        <button
          type="button"
          className={primaryBtn}
          disabled={!initialized.current || busy !== null}
          onClick={() => void onConfirm()}
        >
          <Check className="mr-2 inline size-5" />
          {busy === "confirm" ? "확정 중…" : "분석 확정"}
        </button>
      </div>
      <div className="border-t-2 border-border pt-5">
        <h3 className="text-[20px] font-bold">확정 리포트 다운로드</h3>
        <p className="mt-1 text-muted-foreground">
          확정된 분야별 분석과 컨설턴트 코멘트를 PDF와 엑셀로 저장합니다.
        </p>
        {!confirmedAt && (
          <p className="mt-3 rounded-xl bg-secondary p-4 font-semibold">
            분석 확정 후 파일을 만들 수 있습니다.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            className={ghostBtn}
            disabled={!confirmedAt || busy !== null}
            onClick={() => void prepare("pdf")}
          >
            <FileText className="mr-2 inline size-5" />
            {busy === "pdf" ? "PDF 만드는 중…" : "PDF 준비"}
          </button>
          <button
            type="button"
            className={ghostBtn}
            disabled={!confirmedAt || busy !== null}
            onClick={() => void prepare("excel")}
          >
            <FileSpreadsheet className="mr-2 inline size-5" />
            {busy === "excel" ? "엑셀 만드는 중…" : "엑셀 준비"}
          </button>
          {prepared && (
            <button
              type="button"
              className={primaryBtn}
              onClick={() => void deliverFile(prepared.blob, prepared.fileName)}
            >
              <Download className="mr-2 inline size-5" />
              {prepared.fileName.endsWith(".pdf") ? "PDF 파일 저장" : "엑셀 파일 저장"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
