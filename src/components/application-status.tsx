import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { FilePicker } from "@/components/file-picker";
import { appointmentDisplay } from "@/lib/consultation-schedule";
import {
  createApplicantUploadUrls,
  lookupApplication,
  submitApplicantAttachments,
} from "@/lib/applications.functions";
import { LOOKUP_ERROR, STATUS_MESSAGES, type Status } from "@/lib/clients";

const big = "text-[18px] leading-relaxed";
const btn = "min-h-14 rounded-xl px-6 text-[18px] font-bold disabled:opacity-40";
const primaryBtn = `${btn} bg-primary text-primary-foreground`;
const warmBtn = `${btn} bg-warm text-warm-foreground`;
const inputCls = "w-full min-h-14 rounded-xl border-2 border-border bg-card px-4 text-[18px]";
type Result = { appointments?: { label: string; at: string; done: boolean }[]; consultationStatus?: string; status: Status; requestMessage: string; rejectionReason: string };

export function ApplicationStatusLookup() {
  const lookup = useServerFn(lookupApplication);
  const getSlots = useServerFn(createApplicantUploadUrls);
  const save = useServerFn(submitApplicantAttachments);
  const [number, setNumber] = useState("");
  const [last4, setLast4] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const credentials = { applicationNumber: number, phoneLast4: last4 };

  async function find() {
    setBusy(true);
    setError("");
    setMessage("");
    setResult(null);
    setFiles([]);
    try {
      setResult(await lookup({ data: credentials }));
    } catch {
      setError(LOOKUP_ERROR);
    } finally {
      setBusy(false);
    }
  }
  async function upload() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { uploadId, slots } = await getSlots({
        data: {
          ...credentials,
          files: files.map((file) => ({ name: file.name, size: file.size })),
        },
      });
      for (const [index, slot] of slots.entries()) {
        const file = files[index];
        if (!file) throw new Error("파일을 다시 선택해 주세요.");
        const { error: uploadError } = await supabase.storage
          .from("application-files")
          .uploadToSignedUrl(slot.path, slot.token, file);
        if (uploadError) throw uploadError;
      }
      await save({
        data: {
          ...credentials,
          uploadId,
          files: slots.map(({ name, path, size }) => ({ name, path, size })),
        },
      });
      setFiles([]);
      setResult((current) => (current ? { ...current, status: "자료 접수" } : current));
      setMessage("자료를 안전하게 접수했습니다.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "자료를 올리지 못했습니다. 다시 시도해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={`mx-auto max-w-3xl space-y-6 ${big}`}>
      <div className="rounded-2xl border-2 border-border bg-card p-6">
        <h2 className="text-[24px] font-bold">신청번호와 연락처를 확인해 주세요</h2>
        <p className="mt-2">신청 완료 화면의 번호와 신청서 연락처의 마지막 4자리를 입력하세요.</p>
        <div className="mt-5 space-y-4">
          <label className="block space-y-2">
            <span className="font-bold">신청번호</span>
            <input
              aria-label="신청번호"
              className={inputCls}
              placeholder="예: C-1A2B3C4D5E"
              value={number}
              maxLength={12}
              autoCapitalize="characters"
              onChange={(e) => setNumber(e.target.value)}
            />
          </label>
          <label className="block space-y-2">
            <span className="font-bold">연락처 뒤 4자리</span>
            <input
              aria-label="연락처 뒤 4자리"
              className={inputCls}
              placeholder="1234"
              value={last4}
              maxLength={4}
              inputMode="numeric"
              onChange={(e) => setLast4(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <button
            type="button"
            className={`${primaryBtn} flex w-full items-center justify-center gap-2`}
            disabled={number.trim().length !== 12 || last4.length !== 4 || busy}
            onClick={() => void find()}
          >
            <Search />
            {busy && !result ? "확인하는 중…" : "신청 결과 확인"}
          </button>
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border-2 border-destructive bg-card p-5 font-semibold text-destructive"
        >
          {error}
        </p>
      )}
      {result && (
        <div className="rounded-2xl border-2 border-primary bg-card p-6" role="status">
          <p className="font-bold text-primary">현재 상태: {result.consultationStatus || result.status}</p>
          <h2 className="mt-3 text-[23px] font-bold">
            {result.consultationStatus ? consultationMessage(result.consultationStatus) : result.status === "자료 요청"
              ? result.requestMessage || STATUS_MESSAGES[result.status]
              : STATUS_MESSAGES[result.status]}
          </h2>
          {Boolean(result.appointments?.length) && <section className="mt-5 border-y border-border py-4" aria-label="약속 일정"><h3 className="font-bold">담당자와 정한 약속</h3><ul className="mt-2 space-y-2">{result.appointments?.map(item => <li key={item.label}><b>{item.label}</b>: {appointmentDisplay(item.at)}{item.done ? " · 완료" : ""}</li>)}</ul></section>}
          {result.status === "거부" && (
            <p className="mt-4 rounded-xl bg-secondary p-4">
              <b>거부 사유:</b> {result.rejectionReason}
            </p>
          )}
          {result.status === "자료 요청" && (
            <div className="mt-6 space-y-4 border-t-2 border-border pt-6">
              <FilePicker
                files={files}
                setFiles={setFiles}
                note="승인된 신청입니다. 매출 엑셀, PDF, 사진을 올려 주세요."
              />
              <button
                type="button"
                className={`${warmBtn} w-full`}
                disabled={!files.length || busy}
                onClick={() => void upload()}
              >
                {busy ? "자료 올리는 중…" : "자료 올리기"}
              </button>
            </div>
          )}
          {message && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-secondary p-4 font-bold text-primary">
              <CheckCircle2 />
              {message}
            </p>
          )}
        </div>
      )}
      <p>
        아직 신청하지 않으셨나요?{" "}
        <Link to="/consulting-apply" className="font-bold text-primary underline">
          컨설팅 신청하기
        </Link>
      </p>
    </section>
  );
}

function consultationMessage(status: string) {
  if (status === "추가 자료 요청") return "추가 자료가 필요합니다. 담당자와 전달 방법을 상의해 주세요.";
  if (status === "취소 또는 종료") return "신청이 취소 또는 종료되었습니다.";
  if (status === "상담 완료" || status === "상담 진행 완료" || status === "보고서 완료") return "상담이 완료되었습니다.";
  if (status === "상담 일정 조율 중" || status === "상담 예정") return "상담 일정을 조율하고 있습니다.";
  if (status === "접수 완료" || status === "신규 신청") return "신청이 접수되었습니다. 확인 후 안내드릴게요.";
  return "상담 내용을 확인하고 있습니다.";
}
