import { MarketingConsent, PrivacyNotice } from "@/components/privacy-notice";
import { useBusinessState } from "@/components/business-context";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { StatusBadge } from "@/components/client-views";
import { displayName } from "@/lib/clients";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Check, Phone, Plus } from "lucide-react";
import {
  APPLICANT_TYPES,
  CONSULTING_AREAS,
  DONE_MESSAGE,
  LECTURES,
  PHONE_NUMBER,
  SALES_DATA_NOTE,
  canProceedAreas,
  isValidPhone,
  toggleArea,
} from "@/lib/applications";
import { listApplications, submitApplication } from "@/lib/applications.functions";
import { customerTypeLabel } from "@/lib/customer-types";

const big = "text-[17px] leading-relaxed";
const btn = "min-h-14 rounded-xl px-6 text-[18px] font-bold disabled:opacity-40";
const primaryBtn = `${btn} bg-primary text-primary-foreground`;
const warmBtn = `${btn} bg-warm text-warm-foreground`;
const ghostBtn = `${btn} border-2 border-border bg-card text-foreground`;
const inputCls = "w-full min-h-14 rounded-xl border-2 border-border bg-card px-4 text-[18px]";

function PhoneButton() {
  return (
    <a
      href={`tel:${PHONE_NUMBER.replace(/-/g, "")}`}
      className={`${ghostBtn} mt-8 flex w-full items-center justify-center gap-2`}
    >
      <Phone /> 전화로 신청하기({PHONE_NUMBER})
    </a>
  );
}
function Steps({ step, total }: { step: number; total: number }) {
  return (
    <p className={`${big} font-semibold text-primary`}>
      {step} / {total} 단계
    </p>
  );
}
/** 고른 분야의 상세 분석 내용을 2·3단계와 완료 화면에서 그대로 보여 줍니다. */
function AreaSummary({ areas, title }: { areas: string[]; title?: string }) {
  const picked = CONSULTING_AREAS.filter((a) => areas.includes(a.label));
  if (!picked.length) return null;
  return (
    <div className="space-y-4 rounded-2xl border-2 border-border bg-card p-5">
      <p className="text-[19px] font-bold text-primary">{title ?? "고른 분야와 함께 볼 내용"}</p>
      <ul className="space-y-4">
        {picked.map((a) => (
          <li key={a.id}>
            <p className="text-[18px] font-bold">{a.label}</p>
            <ul className="mt-2 space-y-2">
              {a.details.map((d) => (
                <li key={d} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-warm" aria-hidden />
                  <span className="text-[17px] leading-relaxed">{d}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Done({
  applicationNumber,
  areas,
}: {
  applicationNumber?: string;
  areas?: string[];
}) {
  return (
    <div className="space-y-6" role="status">
      <div className="rounded-2xl border-2 border-primary bg-card p-8 text-center">
        <Check className="mx-auto mb-3 size-12 text-primary" />
        <p className="text-[22px] font-bold">{DONE_MESSAGE}</p>
        {applicationNumber && (
          <div className="mt-6 rounded-2xl bg-secondary p-6">
            <p className="text-[18px] font-bold">신청번호</p>
            <p className="my-3 break-all text-[34px] font-extrabold tracking-wide text-primary">
              {applicationNumber}
            </p>
            <p className="text-[18px] font-semibold">
              신청번호를 메모해 두세요. 결과 확인에 필요해요.
            </p>
            <Link
              to="/application-status"
              className={`${primaryBtn} mt-5 inline-flex items-center justify-center`}
            >
              신청 결과 확인하기
            </Link>
          </div>
        )}
        {!applicationNumber && (
          <Link to="/application-status" className={`${primaryBtn} mt-6 inline-flex items-center justify-center`}>
            신청 결과 확인
          </Link>
        )}
      </div>
      {areas && areas.length > 0 && (
        <AreaSummary areas={areas} title="신청해 주신 분야와 분석 내용" />
      )}
    </div>
  );
}
function Choice({
  options,
  value,
  onChange,
}: {
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={`${btn} border-2 ${value === o ? "border-warm bg-warm text-warm-foreground" : "border-border bg-card text-foreground"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
function Field({
  label,
  required,
  group,
  children,
}: {
  label: string;
  required?: boolean;
  group?: boolean;
  children: React.ReactNode;
}) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="block space-y-2" {...(group ? { role: "group", "aria-label": label } : {})}>
      <span className={`${big} font-bold`}>
        {label}
        {required && <span className="text-warm"> (필수)</span>}
      </span>
      {children}
    </Tag>
  );
}
function Consent({
  value,
  onChange,
  withSales,
  marketingConsent,
  onMarketingChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  withSales?: boolean;
  marketingConsent: boolean;
  onMarketingChange: (value: boolean) => void;
}) {
  return (
    <div className="rounded-xl border-2 border-border bg-card p-5">
      <PrivacyNotice />
      {withSales && <p className={`${big} mt-2 font-semibold`}>{SALES_DATA_NOTE}</p>}
      <label className={`${big} mt-3 flex items-center gap-3 font-bold`}>
        <input
          type="checkbox"
          className="size-7 accent-[var(--warm)]"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
        />
        개인정보 수집·이용에 동의합니다 (필수)
      </label>
      <MarketingConsent value={marketingConsent} onChange={onMarketingChange} />
    </div>
  );
}
function About({
  type,
  setType,
  name,
  setName,
  phone,
  setPhone,
}: {
  type: string;
  setType: (v: string) => void;
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
}) {
  return (
    <>
      <Field label="고객 유형" required group>
        <Choice options={APPLICANT_TYPES} value={type} onChange={setType} />
      </Field>
      <Field label="이름" required>
        <input
          className={inputCls}
          value={name}
          maxLength={50}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <Field label="연락처" required>
        <input
          className={inputCls}
          inputMode="tel"
          placeholder="010-1234-5678"
          value={phone}
          maxLength={13}
          onChange={(e) => setPhone(e.target.value)}
        />
        {phone && !isValidPhone(phone) && (
          <span className={`${big} text-destructive`}>
            연락처를 010-1234-5678 형식으로 적어 주세요.
          </span>
        )}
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
  const [businessName, setBusinessName] = useState("");
  const [useName, setUseName] = useState(false);
  const [concern, setConcern] = useState("");
  const [consent, setConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [applicationNumber, setApplicationNumber] = useState("");
  const step2Ok = !!type && name.trim() && isValidPhone(phone);
  const step3Ok = consent;
  async function send() {
    setBusy(true);
    setError("");
    try {
      const saved = await submit({
        data: {
          businessName: useName ? "" : businessName,
          kind: "consulting",
          areas,
          applicantType: type,
          name,
          phone,
          industry,
          concern,
          consent,
          marketingConsent,
        },
      });
      setApplicationNumber(saved.applicationNumber);
    } catch {
      setError("신청을 저장하지 못했습니다. 잠시 후에 다시 눌러 주세요.");
    }
    setBusy(false);
  }
  return (
    <section className={`mx-auto max-w-3xl space-y-6 ${big}`}>
      {applicationNumber ? (
        <Done applicationNumber={applicationNumber} areas={areas} />
      ) : (
        <>
          <Steps step={step} total={3} />
          {step === 1 && (
            <>
              <h2 className="text-[28px] font-bold">어떤 부분이 가장 고민이세요?</h2>
              <p className="text-[18px]">
                지금 고민되는 것을 모두 눌러 주세요. 여러 개 골라도 됩니다.
              </p>
              <div className="grid gap-4">
                {CONSULTING_AREAS.map((a) => {
                  const on = areas.includes(a.label);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setAreas(toggleArea(areas, a.label))}
                      className={`relative rounded-2xl border-[3px] p-6 text-left ${
                        on
                          ? "border-warm bg-warm/10 ring-2 ring-warm"
                          : "border-border bg-card hover:border-primary/50"
                      }`}
                    >
                      <span
                        className={`absolute right-5 top-5 flex size-10 items-center justify-center rounded-full border-2 ${
                          on
                            ? "border-warm bg-warm text-warm-foreground"
                            : "border-border bg-card text-muted-foreground"
                        }`}
                        aria-hidden
                      >
                        {on ? <Check /> : <Plus />}
                      </span>
                      <span className="block pr-12 text-[22px] font-bold">{a.label}</span>
                      <span className="mt-2 block pr-8 text-[17px] leading-relaxed">{a.desc}</span>
                      {on && (
                        <span className="mt-4 block rounded-xl border-2 border-warm/40 bg-card p-4">
                          <span className="block text-[16px] font-bold text-primary">
                            이렇게 함께 봐드려요
                          </span>
                          <span className="mt-2 block space-y-2">
                            {a.details.map((d) => (
                              <span key={d} className="flex gap-3">
                                <span
                                  className="mt-2 size-2 shrink-0 rounded-full bg-warm"
                                  aria-hidden
                                />
                                <span className="text-[17px] leading-relaxed">{d}</span>
                              </span>
                            ))}
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-[18px] font-bold text-primary" aria-live="polite">
                {areas.length}개 선택했어요
              </p>
              <button
                className={`${primaryBtn} w-full`}
                disabled={!canProceedAreas(areas)}
                onClick={() => setStep(2)}
              >
                다음
              </button>
            </>
          )}
          {step > 1 && <AreaSummary areas={areas} />}
          {step === 2 && (
            <>
              <About {...{ type, setType, name, setName, phone, setPhone }} />
              <div className="space-y-2">
                <p className="font-bold">업체명(가게 이름)</p>
                <input
                  aria-label="업체명"
                  className={inputCls}
                  placeholder="예: 행복분식"
                  value={useName ? name : businessName}
                  disabled={useName}
                  maxLength={60}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
                <button
                  type="button"
                  aria-pressed={useName}
                  onClick={() => setUseName(!useName)}
                  className={`${btn} border-2 ${useName ? "border-warm bg-warm text-warm-foreground" : "border-border bg-card text-foreground"}`}
                >
                  {useName && <Check className="mr-1 inline" />}이름으로 대신하기
                </button>
              </div>
              <Field label="업종">
                <input
                  className={inputCls}
                  placeholder="예: 음식점, 미용실"
                  value={industry}
                  maxLength={50}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              </Field>
              <div className="flex gap-3">
                <button className={`${ghostBtn} flex-1`} onClick={() => setStep(1)}>
                  이전
                </button>
                <button
                  className={`${primaryBtn} flex-1`}
                  disabled={!step2Ok}
                  onClick={() => setStep(3)}
                >
                  다음
                </button>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <Field label="지금 가장 큰 고민 한 줄">
                <input
                  className={inputCls}
                  placeholder="예: 점심 손님이 줄었어요"
                  value={concern}
                  maxLength={200}
                  onChange={(e) => setConcern(e.target.value)}
                />
              </Field>
              <p className="rounded-xl bg-secondary p-4 font-semibold">
                지금은 자료 없이 신청하세요. 승인 후 신청 결과 확인 화면에서 자료를 올릴 수 있어요.
              </p>
              <Consent value={consent} onChange={setConsent} marketingConsent={marketingConsent} onMarketingChange={setMarketingConsent} withSales />
              {error && <p className="text-destructive">{error}</p>}
              <div className="flex gap-3">
                <button className={`${ghostBtn} flex-1`} onClick={() => setStep(2)}>
                  이전
                </button>
                <button className={`${warmBtn} flex-1`} disabled={!step3Ok || busy} onClick={send}>
                  {busy ? "보내는 중…" : "신청하기"}
                </button>
              </div>
            </>
          )}
        </>
      )}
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
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function send() {
    setBusy(true);
    setError("");
    try {
      await submit({
        data: { kind: "lecture", lectureTitle: lecture, applicantType: type, name, phone, consent, marketingConsent },
      });
      setDone(true);
    } catch {
      setError("신청을 저장하지 못했습니다. 다시 눌러 주시거나 전화로 신청해 주세요.");
    }
    setBusy(false);
  }
  return (
    <section className={`mx-auto max-w-3xl space-y-6 ${big}`}>
      {done ? (
        <Done />
      ) : !lecture ? (
        <div className="grid gap-5">
          {LECTURES.map((l) => (
            <article key={l.title} className="rounded-2xl border-2 border-border bg-card p-6">
              <h2 className="text-[22px] font-bold">{l.title}</h2>
              <p className="mt-2">{l.desc}</p>
              <p className="mt-2 font-semibold text-primary">{l.when}</p>
              <button
                className={`${warmBtn} mt-4 w-full`}
                onClick={() => {
                  setLecture(l.title);
                  setStep(1);
                }}
              >
                신청하기
              </button>
            </article>
          ))}
        </div>
      ) : (
        <>
          <Steps step={step} total={2} />
          <p className="rounded-xl bg-secondary p-4">
            <b>신청 강의:</b> {lecture}
          </p>
          {step === 1 ? (
            <>
              <About {...{ type, setType, name, setName, phone, setPhone }} />
              <div className="flex gap-3">
                <button className={`${ghostBtn} flex-1`} onClick={() => setLecture("")}>
                  강의 다시 고르기
                </button>
                <button
                  className={`${primaryBtn} flex-1`}
                  disabled={!type || !name.trim() || !isValidPhone(phone)}
                  onClick={() => setStep(2)}
                >
                  다음
                </button>
              </div>
            </>
          ) : (
            <>
              <Consent value={consent} onChange={setConsent} marketingConsent={marketingConsent} onMarketingChange={setMarketingConsent} />
              {error && <p className="text-destructive">{error}</p>}
              <div className="flex gap-3">
                <button className={`${ghostBtn} flex-1`} onClick={() => setStep(1)}>
                  이전
                </button>
                <button className={`${warmBtn} flex-1`} disabled={!consent || busy} onClick={send}>
                  {busy ? "보내는 중…" : "신청하기"}
                </button>
              </div>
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
  const navigate = useNavigate();
  const { setClientId } = useBusinessState();
  const q = useQuery({ queryKey: ["member", "clients-all"], queryFn: () => list() });
  const rows = q.data ?? [];
  const clients = rows.filter((r) => r.kind === "consulting");
  const lectures = rows.filter((r) => r.kind === "lecture");
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of clients) for (const k of r.areas) m.set(k, (m.get(k) ?? 0) + 1);
    return [...m];
  }, [clients]);
  if (q.isLoading) return <p className={big}>불러오는 중…</p>;
  if (q.error) return <p className={`${big} text-destructive`}>신청 목록을 불러오지 못했습니다.</p>;
  return (
    <section className={`space-y-5 ${big}`}>
      <div className="flex flex-wrap gap-3">
        {counts.map(([k, n]) => (
          <span
            key={k}
            className="rounded-xl border-2 border-border bg-card px-4 py-2 font-semibold"
          >
            {k} <b className="text-warm">{n}건</b>
          </span>
        ))}
      </div>
      <h2 className="text-[22px] font-bold">컨설팅 신청 업체</h2>
      {!clients.length ? (
        <p>아직 들어온 컨설팅 신청이 없습니다.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border-2 border-border bg-card">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-secondary">
              <tr>
                {["상태", "신청일", "업체명", "고객 유형", "업종", "상담 목적 · 전문 분석 분야", "희망 일정 (미확정)"].map((h) => (
                  <th key={h} className="p-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map((r) => (
                <tr
                  key={r.id}
                  className="cursor-pointer border-t border-border align-top hover:bg-secondary"
                  onClick={() => { setClientId(r.id); void navigate({ to: "/admin/applications/$id", params: { id: r.id } }); }}
                >
                  <td className="p-3 whitespace-nowrap">
                    <StatusBadge value={r.status === "자료 요청" ? "승인 · 자료 요청" : r.status} />
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {format(new Date(r.created_at), "yyyy-MM-dd")}
                  </td>
                  <td className="p-3">
                    <Link
                      to="/admin/applications/$id"
                      params={{ id: r.id }}
                      className="font-bold text-primary underline"
                      onClick={(e) => { e.stopPropagation(); setClientId(r.id); }}
                    >
                      {displayName(r)}
                    </Link>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {r.application_number}
                    </span>
                    <Link to="/dashboard" search={{ client: r.id }} onClick={(event) => { event.stopPropagation(); setClientId(r.id); }} className="mt-1 block text-sm text-primary underline">대시보드 보기</Link>
                  </td>
                  <td className="p-3">{customerTypeLabel(r.applicant_type)}</td>
                  <td className="p-3">{r.industry || "-"}</td>
                  <td className="p-3">{r.consultation_purpose && <p>상담 목적: {r.consultation_purpose}</p>}{r.diagnosis_id && <p>무료 기초 진단 후 신청</p>}{r.areas.join(", ") || "전문 분석 분야: 상담 후 확인"}</td>
                  <td className="p-3 whitespace-nowrap">
                    {r.preferred_schedule_text || [r.preferred_date, r.preferred_slot].filter(Boolean).join(" ") || "담당자와 조율"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2 className="text-[22px] font-bold">강의 신청</h2>
      {!lectures.length ? (
        <p>아직 들어온 강의 신청이 없습니다.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border-2 border-border bg-card">
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-secondary">
              <tr>
                {["신청일", "강의", "이름", "연락처", "고객 유형"].map((h) => (
                  <th key={h} className="p-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lectures.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="p-3">{format(new Date(r.created_at), "M/d HH:mm")}</td>
                  <td className="p-3">{r.lecture_title}</td>
                  <td className="p-3">{r.name}</td>
                  <td className="p-3">
                    <a className="text-primary underline" href={`tel:${r.phone}`}>
                      {r.phone}
                    </a>
                  </td>
                  <td className="p-3">{customerTypeLabel(r.applicant_type)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
