import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Check, FileUp, Phone, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Calendar } from "@/components/ui/calendar";
import {
  APPLICANT_TYPES,
  CONSULTING_AREAS,
  DONE_MESSAGE,
  LECTURES,
  PHONE_NUMBER,
  NO_FILE_NOTE,
  SALES_DATA_NOTE,
  fileProblem,
  SLOTS,
  canProceedAreas,
  isValidPhone,
  toggleArea,
} from "@/lib/applications";
import { createUploadUrls, getAttachmentUrl, listApplications, submitApplication } from "@/lib/applications.functions";

const big = "text-[17px] leading-relaxed";
const btn = "min-h-14 rounded-xl px-6 text-[18px] font-bold disabled:opacity-40";
const primaryBtn = `${btn} bg-primary text-primary-foreground`;
const warmBtn = `${btn} bg-warm text-warm-foreground`;
const ghostBtn = `${btn} border-2 border-border bg-card text-foreground`;
const inputCls = "w-full min-h-14 rounded-xl border-2 border-border bg-card px-4 text-[18px]";

function PhoneButton() {
  return (
    <a href={`tel:${PHONE_NUMBER.replace(/-/g, "")}`} className={`${ghostBtn} mt-8 flex w-full items-center justify-center gap-2`}>
      <Phone /> 전화로 신청하기({PHONE_NUMBER})
    </a>
  );
}
function Steps({ step, total }: { step: number; total: number }) {
  return <p className={`${big} font-semibold text-primary`}>{step} / {total} 단계</p>;
}
function Done() {
  return (
    <div className="rounded-2xl border-2 border-primary bg-card p-8 text-center" role="status">
      <Check className="mx-auto mb-3 size-12 text-primary" />
      <p className="text-[22px] font-bold">{DONE_MESSAGE}</p>
    </div>
  );
}
function Choice({ options, value, onChange }: { options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}
          className={`${btn} border-2 ${value === o ? "border-warm bg-warm text-warm-foreground" : "border-border bg-card text-foreground"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}
function Field({ label, required, group, children }: { label: string; required?: boolean; group?: boolean; children: React.ReactNode }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="block space-y-2" {...(group ? { role: "group", "aria-label": label } : {})}>
      <span className={`${big} font-bold`}>{label}{required && <span className="text-warm"> (필수)</span>}</span>
      {children}
    </Tag>
  );
}
function Consent({ value, onChange, withSales }: { value: boolean; onChange: (v: boolean) => void; withSales?: boolean }) {
  return (
    <div className="rounded-xl border-2 border-border bg-card p-5">
      <p className={big}>수집 항목: 이름, 연락처, 구분 등 신청서에 적은 내용 · 이용 목적: 신청 확인 연락 · 보관: 상담 종료 후 1년</p>
      {withSales && <p className={`${big} mt-2 font-semibold`}>{SALES_DATA_NOTE}</p>}
      <label className={`${big} mt-3 flex items-center gap-3 font-bold`}>
        <input type="checkbox" className="size-7 accent-[var(--warm)]" checked={value} onChange={(e) => onChange(e.target.checked)} />
        개인정보 수집·이용에 동의합니다 (필수)
      </label>
    </div>
  );
}
function FilePicker({ files, setFiles }: { files: File[]; setFiles: (f: File[]) => void }) {
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);
  function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      const p = fileProblem(f.name, f.size, next.length);
      if (p) problems.push(p); else next.push(f);
    }
    setFiles(next);
    setMsg(problems.join(" "));
  }
  return (
    <div className="space-y-3">
      <p className={`${big} font-bold`}>자료 올리기 <span className="font-normal">(선택)</span></p>
      <p className={`${big} rounded-xl bg-secondary p-4`}>{NO_FILE_NOTE}</p>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`rounded-2xl border-[3px] border-dashed p-8 text-center ${over ? "border-warm bg-secondary" : "border-border bg-card"}`}
      >
        <FileUp className="mx-auto mb-3 size-10 text-primary" />
        <p className={big}>매출 엑셀(.xlsx, .xls, .csv), PDF, 사진을 여기에 끌어다 놓으세요</p>
        <p className={`${big} mb-4`}>여러 개 올릴 수 있어요 (한 파일 20MB, 최대 10개)</p>
        <label className={`${primaryBtn} inline-flex cursor-pointer items-center`}>
          파일 선택
          <input type="file" multiple className="sr-only" accept=".xlsx,.xls,.csv,.pdf,image/*" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      </div>
      {msg && <p className={`${big} text-destructive`}>{msg}</p>}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl border-2 border-border bg-card p-3">
              <span className={`${big} flex-1 break-all`}>{f.name} <span className="text-muted-foreground">({(f.size / 1024 / 1024).toFixed(1)}MB)</span></span>
              <button type="button" className={`${ghostBtn} flex items-center gap-1`} onClick={() => setFiles(files.filter((_, j) => j !== i))}><X />빼기</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
function About({ type, setType, name, setName, phone, setPhone }: { type: string; setType: (v: string) => void; name: string; setName: (v: string) => void; phone: string; setPhone: (v: string) => void }) {
  return (
    <>
      <Field label="구분" required group><Choice options={APPLICANT_TYPES} value={type} onChange={setType} /></Field>
      <Field label="이름" required><input className={inputCls} value={name} maxLength={50} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="연락처" required>
        <input className={inputCls} inputMode="tel" placeholder="010-1234-5678" value={phone} maxLength={13} onChange={(e) => setPhone(e.target.value)} />
        {phone && !isValidPhone(phone) && <span className={`${big} text-destructive`}>연락처를 010-1234-5678 형식으로 적어 주세요.</span>}
      </Field>
    </>
  );
}

export function ConsultingApply() {
  const submit = useServerFn(submitApplication);
  const [step, setStep] = useState(1);
  const [areas, setAreas] = useState<string[]>([]);
  const [type, setType] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [industry, setIndustry] = useState("");
  const [concern, setConcern] = useState("");
  const [date, setDate] = useState<Date>();
  const [slot, setSlot] = useState("");
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const getSlots = useServerFn(createUploadUrls);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const step2Ok = !!type && name.trim() && isValidPhone(phone);
  const step3Ok = !!date && !!slot && consent;
  async function send() {
    setBusy(true); setError("");
    try {
      let attachments: { uploadId: string; files: { name: string; path: string; size: number }[] } | undefined;
      if (files.length) {
        const { uploadId, slots } = await getSlots({ data: { files: files.map((f) => ({ name: f.name, size: f.size })) } });
        for (const [i, s] of slots.entries()) {
          const { error: upErr } = await supabase.storage.from("application-files").uploadToSignedUrl(s.path, s.token, files[i]!);
          if (upErr) throw upErr;
        }
        attachments = { uploadId, files: slots.map(({ name, path, size }) => ({ name, path, size })) };
      }
      await submit({ data: { attachments, kind: "consulting", areas, applicantType: type, name, phone, industry, concern, preferredDate: format(date!, "yyyy-MM-dd"), preferredSlot: slot, consent } });
      setDone(true);
    } catch { setError("신청을 저장하지 못했습니다. 다시 눌러 주시거나 전화로 신청해 주세요."); }
    setBusy(false);
  }
  return (
    <section className={`mx-auto max-w-3xl space-y-6 ${big}`}>
      {done ? <Done /> : (
        <>
          <Steps step={step} total={3} />
          {step === 1 && (
            <>
              <h2 className="text-[26px] font-bold">어떤 부분이 가장 고민이세요?</h2>
              <p>해당하는 것을 모두 눌러 주세요. 여러 개 골라도 됩니다.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {CONSULTING_AREAS.map((a) => {
                  const on = areas.includes(a.label);
                  return (
                    <button key={a.id} type="button" aria-pressed={on} onClick={() => setAreas(toggleArea(areas, a.label))}
                      className={`relative rounded-2xl border-[3px] bg-card p-6 text-left ${on ? "border-warm" : "border-border"}`}>
                      <span className={`absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border-2 ${on ? "border-warm bg-warm text-warm-foreground" : "border-border"}`}>{on && <Check />}</span>
                      <span className="block pr-10 text-[21px] font-bold">{a.label}</span>
                      <span className="mt-2 block">{a.desc}</span>
                    </button>
                  );
                })}
              </div>
              <p className="font-bold text-primary" aria-live="polite">{areas.length}개 선택했어요</p>
              <button className={`${primaryBtn} w-full`} disabled={!canProceedAreas(areas)} onClick={() => setStep(2)}>다음</button>
            </>
          )}
          {step > 1 && <p className="rounded-xl bg-secondary p-4"><b>고른 분야:</b> {areas.join(", ")}</p>}
          {step === 2 && (
            <>
              <About {...{ type, setType, name, setName, phone, setPhone }} />
              <Field label="업종"><input className={inputCls} placeholder="예: 음식점, 미용실" value={industry} maxLength={50} onChange={(e) => setIndustry(e.target.value)} /></Field>
              <div className="flex gap-3"><button className={`${ghostBtn} flex-1`} onClick={() => setStep(1)}>이전</button><button className={`${primaryBtn} flex-1`} disabled={!step2Ok} onClick={() => setStep(3)}>다음</button></div>
            </>
          )}
          {step === 3 && (
            <>
              <Field label="지금 가장 큰 고민 한 줄"><input className={inputCls} placeholder="예: 점심 손님이 줄었어요" value={concern} maxLength={200} onChange={(e) => setConcern(e.target.value)} /></Field>
              <div className="space-y-2">
                <p className="font-bold">희망 날짜<span className="text-warm"> (필수)</span>{date && ` — ${format(date, "M월 d일 (EEE)", { locale: ko })}`}</p>
                <Calendar mode="single" selected={date} onSelect={setDate} locale={ko} disabled={{ before: new Date() }} className="pointer-events-auto rounded-xl border-2 border-border bg-card p-3 [--cell-size:3rem] text-[17px]" />
              </div>
              <Field label="희망 시간" required group><Choice options={SLOTS} value={slot} onChange={setSlot} /></Field>
              <FilePicker files={files} setFiles={setFiles} />
              <Consent value={consent} onChange={setConsent} withSales />
              {error && <p className="text-destructive">{error}</p>}
              <div className="flex gap-3"><button className={`${ghostBtn} flex-1`} onClick={() => setStep(2)}>이전</button><button className={`${warmBtn} flex-1`} disabled={!step3Ok || busy} onClick={send}>{busy ? (files.length ? "자료 올리는 중…" : "보내는 중…") : "신청하기"}</button></div>
            </>
          )}
        </>
      )}
      <PhoneButton />
    </section>
  );
}

export function LectureApply() {
  const submit = useServerFn(submitApplication);
  const [lecture, setLecture] = useState("");
  const [step, setStep] = useState(1);
  const [type, setType] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function send() {
    setBusy(true); setError("");
    try { await submit({ data: { kind: "lecture", lectureTitle: lecture, applicantType: type, name, phone, consent } }); setDone(true); }
    catch { setError("신청을 저장하지 못했습니다. 다시 눌러 주시거나 전화로 신청해 주세요."); }
    setBusy(false);
  }
  return (
    <section className={`mx-auto max-w-3xl space-y-6 ${big}`}>
      {done ? <Done /> : !lecture ? (
        <div className="grid gap-5">
          {LECTURES.map((l) => (
            <article key={l.title} className="rounded-2xl border-2 border-border bg-card p-6">
              <h2 className="text-[22px] font-bold">{l.title}</h2>
              <p className="mt-2">{l.desc}</p>
              <p className="mt-2 font-semibold text-primary">{l.when}</p>
              <button className={`${warmBtn} mt-4 w-full`} onClick={() => { setLecture(l.title); setStep(1); }}>신청하기</button>
            </article>
          ))}
        </div>
      ) : (
        <>
          <Steps step={step} total={2} />
          <p className="rounded-xl bg-secondary p-4"><b>신청 강의:</b> {lecture}</p>
          {step === 1 ? (
            <>
              <About {...{ type, setType, name, setName, phone, setPhone }} />
              <div className="flex gap-3"><button className={`${ghostBtn} flex-1`} onClick={() => setLecture("")}>강의 다시 고르기</button><button className={`${primaryBtn} flex-1`} disabled={!type || !name.trim() || !isValidPhone(phone)} onClick={() => setStep(2)}>다음</button></div>
            </>
          ) : (
            <>
              <Consent value={consent} onChange={setConsent} />
              {error && <p className="text-destructive">{error}</p>}
              <div className="flex gap-3"><button className={`${ghostBtn} flex-1`} onClick={() => setStep(1)}>이전</button><button className={`${warmBtn} flex-1`} disabled={!consent || busy} onClick={send}>{busy ? "보내는 중…" : "신청하기"}</button></div>
            </>
          )}
        </>
      )}
      <PhoneButton />
    </section>
  );
}

export function ApplicationsList() {
  const list = useServerFn(listApplications);
  const q = useQuery({ queryKey: ["applications"], queryFn: () => list() });
  const [filter, setFilter] = useState<"all" | "consulting" | "lecture">("all");
  const rows = q.data ?? [];
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) for (const k of r.kind === "consulting" ? r.areas : [r.lecture_title ?? "강의"]) m.set(k, (m.get(k) ?? 0) + 1);
    return [...m];
  }, [rows]);
  if (q.isLoading) return <p className={big}>불러오는 중…</p>;
  if (q.error) return <p className={`${big} text-destructive`}>신청 목록을 불러오지 못했습니다.</p>;
  const shown = rows.filter((r) => filter === "all" || r.kind === filter);
  return (
    <section className={`space-y-5 ${big}`}>
      <div className="flex flex-wrap gap-3">
        {counts.length ? counts.map(([k, n]) => <span key={k} className="rounded-xl border-2 border-border bg-card px-4 py-2 font-semibold">{k} <b className="text-warm">{n}건</b></span>) : <p>아직 들어온 신청이 없습니다.</p>}
      </div>
      <Choice options={["전체", "컨설팅", "강의"]} value={{ all: "전체", consulting: "컨설팅", lecture: "강의" }[filter]} onChange={(v) => setFilter(v === "컨설팅" ? "consulting" : v === "강의" ? "lecture" : "all")} />
      <div className="overflow-x-auto rounded-xl border-2 border-border bg-card">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-secondary"><tr>{["신청일", "종류", "분야 / 강의", "이름", "연락처", "구분", "업종", "고민", "희망 일정", "첨부 자료"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="p-3">{format(new Date(r.created_at), "M/d HH:mm")}</td>
                <td className="p-3 font-bold">{r.kind === "consulting" ? "컨설팅" : "강의"}</td>
                <td className="p-3">{r.kind === "consulting" ? r.areas.join(", ") : r.lecture_title}</td>
                <td className="p-3">{r.name}</td>
                <td className="p-3"><a className="text-primary underline" href={`tel:${r.phone}`}>{r.phone}</a></td>
                <td className="p-3">{r.applicant_type}</td>
                <td className="p-3">{r.industry || "-"}</td>
                <td className="p-3">{r.concern || "-"}</td>
                <td className="p-3">{r.preferred_date ? `${r.preferred_date} ${r.preferred_slot ?? ""}` : "-"}</td>
                <td className="p-3"><Attachments value={r.attachments} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Attachments({ value }: { value: unknown }) {
  const open = useServerFn(getAttachmentUrl);
  const files = Array.isArray(value) ? (value as { name: string; path: string }[]) : [];
  if (!files.length) return <>-</>;
  return (
    <ul className="space-y-1">
      {files.map((f) => (
        <li key={f.path}>
          <button type="button" className="text-left text-primary underline" onClick={async () => {
            const w = window.open("", "_blank");
            try { const { url } = await open({ data: { path: f.path } }); if (w) w.location.href = url; else window.location.href = url; }
            catch { w?.close(); alert("파일을 열지 못했습니다."); }
          }}>{f.name}</button>
        </li>
      ))}
    </ul>
  );
}
