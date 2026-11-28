import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, ClipboardList } from "lucide-react";
import { MarketingConsent, PrivacyNotice } from "@/components/privacy-notice";
import { Button } from "@/components/ui/button";
import { submitDiagnosis } from "@/lib/diagnosis.functions";
import {
  CUSTOMER_TYPES, branchQuestions, AGE_GROUPS, CONSULT_METHODS, CONSULT_TIMES, DIAGNOSIS_STEPS, FUND_RANGES, JOBS, PURPOSES, STAGES, WORRIES, YES_NO,
  answersSchema, preparationTopics, requestSchema, stepProblem, summarize, type DiagnosisAnswers,
} from "@/lib/diagnosis";

type Draft = Partial<DiagnosisAnswers>;

function Choices<T extends string>({ label, options, value, onPick }: { label: string; options: readonly T[]; value?: T | undefined; onPick: (v: T) => void }) {
  return <fieldset className="dx-field"><legend>{label}</legend><div className="dx-choices">
    {options.map((o) => <Button variant="outline" type="button" key={o} className={value === o ? "dx-choice selected" : "dx-choice"} aria-pressed={value === o} onClick={() => onPick(o)}>{value === o && <Check />}{o}</Button>)}
  </div></fieldset>;
}
function Text({ label, value, onChange, placeholder, type = "text" }: { label: string; value?: string | undefined; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return <label className="dx-field dx-text">{label}<input type={type} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></label>;
}

export function DiagnosisFlow() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Draft>({ itemUndecided: false, regionUndecided: false, worries: [] });
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState<DiagnosisAnswers | null>(null);
  const set = (patch: Draft) => { setA((prev) => ({ ...prev, ...patch })); setProblem(""); };
  const branch = branchQuestions(a.customerType);
  const branchQuestion = branch[step - 1];
  const total = DIAGNOSIS_STEPS.length;

  if (done) return <DiagnosisResult answers={done} />;

  function next() {
    const p = stepProblem(step, a);
    if (p) { setProblem(p); return; }
    if (step === total - 1) {
      const parsed = answersSchema.safeParse(a);
      if (!parsed.success) { setProblem("빠진 답이 있어요. 앞 단계를 다시 확인해 주세요."); return; }
      setDone(parsed.data);
      return;
    }
    setStep(step + 1);
    window.scrollTo({ top: 0 });
  }

  return <div className="dx-card">
    <div className="dx-progress" aria-label={`${step + 1} / ${total} 단계`}>
      <div className="dx-progress-text"><strong>{step + 1} / {total} 단계</strong><span>{branchQuestion ? "내 사업 상황" : DIAGNOSIS_STEPS[step]}</span></div>
      <div className="dx-bar"><span style={{ width: `${((step + 1) / total) * 100}%` }} /></div>
    </div>
    {step === 0 && <><h2>먼저 사장님에 대해 알려 주세요.</h2>
      <Choices label="어떤 상황에 계세요?" options={CUSTOMER_TYPES} value={a.customerType} onPick={(v) => set({ customerType: v, worries: [] })} />
      <Choices label="연령대" options={AGE_GROUPS} value={a.ageGroup} onPick={(v) => set({ ageGroup: v })} />
      <Choices label="현재 하시는 일" options={JOBS} value={a.job} onPick={(v) => set({ job: v })} />
      <Choices label="희망 상담 방식" options={CONSULT_METHODS} value={a.method} onPick={(v) => set({ method: v })} />
      <Text label="거주 지역 또는 희망 창업 지역" value={a.homeRegion} placeholder="예: 경기 양평군" onChange={(v) => set({ homeRegion: v })} /></>}
    {branchQuestion && <><h2>{branchQuestion.label}</h2><p className="dx-help">정확하지 않아도 괜찮아요. 모르시면 ‘아직 모름’이라고 적어 주세요.</p><Text label={branchQuestion.label} value={a.branchAnswers?.[branchQuestion.key]} onChange={v => set({ branchAnswers: { ...a.branchAnswers, [branchQuestion.key]: v } })} /></>}
    {step === 1 && !branchQuestion && <><h2>창업을 생각하신 이유는 무엇인가요?</h2>
      <Choices label="창업 목적" options={PURPOSES} value={a.purpose} onPick={(v) => set({ purpose: v })} />
      {a.purpose === "기타" && <Text label="기타 목적" value={a.purposeOther} onChange={(v) => set({ purposeOther: v })} />}</>}
    {step === 2 && !branchQuestion && <><h2>지금 어디까지 준비하셨나요?</h2>
      <Choices label="창업 준비 단계" options={STAGES} value={a.stage} onPick={(v) => set({ stage: v })} /></>}
    {step === 3 && !branchQuestion && <><h2>어떤 가게를 생각하고 계세요?</h2>
      <button type="button" className={a.itemUndecided ? "dx-choice selected wide" : "dx-choice wide"} aria-pressed={a.itemUndecided} onClick={() => set({ itemUndecided: !a.itemUndecided })}>{a.itemUndecided && <Check />}아직 결정하지 못함</button>
      {!a.itemUndecided && <><Text label="희망 업종" value={a.industry} placeholder="예: 음식점, 카페, 미용실" onChange={(v) => set({ industry: v })} />
        <Text label="구체적인 창업 아이템 (선택)" value={a.item} placeholder="예: 손칼국수 전문점" onChange={(v) => set({ item: v })} /></>}
      <Text label="기타 의견 (선택)" value={a.itemNote} onChange={(v) => set({ itemNote: v })} /></>}
    {step === 4 && !branchQuestion && <><Choices label="점포를 확보하셨나요?" options={YES_NO} value={a.shopSecured} onPick={v => set({ shopSecured: v })} /><Choices label="상권·경쟁업체 분석이 필요하신가요?" options={YES_NO} value={a.marketReview} onPick={v => set({ marketReview: v })} /><h2>어디에서 시작하고 싶으세요?</h2>
      <button type="button" className={a.regionUndecided ? "dx-choice selected wide" : "dx-choice wide"} aria-pressed={a.regionUndecided} onClick={() => set({ regionUndecided: !a.regionUndecided })}>{a.regionUndecided && <Check />}지역 미정</button>
      {!a.regionUndecided && <><Text label="시·도" value={a.sido} placeholder="예: 경기도" onChange={(v) => set({ sido: v })} />
        <Text label="시·군·구 (선택)" value={a.sigungu} placeholder="예: 양평군" onChange={(v) => set({ sigungu: v })} />
        <Text label="희망 상권 (선택)" value={a.area} placeholder="예: 양평역 앞" onChange={(v) => set({ area: v })} /></>}</>}
    {step === 5 && !branchQuestion && <><h2>자금은 어느 정도 생각하세요?</h2><p className="dx-help">정확하지 않아도 괜찮아요. 모르시면 '아직 결정하지 않음'을 누르세요.</p>
      <Text label="예상 초기 투자비 (선택)" value={a.investment} onChange={v => set({ investment: v })} /><Text label="예상 월 수익 (선택)" value={a.expectedProfit} onChange={v => set({ expectedProfit: v })} />
      <Choices label="현재 보유 자금" options={FUND_RANGES} value={a.funds} onPick={(v) => set({ funds: v })} />
      <Choices label="추가 투자 가능 금액" options={FUND_RANGES} value={a.extraFunds} onPick={(v) => set({ extraFunds: v })} />
      <Choices label="대출 예정이 있나요?" options={YES_NO} value={a.loan} onPick={(v) => set({ loan: v })} />
      <Choices label="퇴직금을 쓰실 예정인가요?" options={YES_NO} value={a.severance} onPick={(v) => set({ severance: v })} /></>}
    {step === 6 && <><h2>가장 큰 고민은 무엇인가요?</h2><p className="dx-help">여러 개 골라도 됩니다. ({a.worries?.length ?? 0}개 선택했어요)</p>
      <div className="dx-choices">{WORRIES.map((w) => { const on = a.worries?.includes(w) ?? false; return <button type="button" key={w} className={on ? "dx-choice selected" : "dx-choice"} aria-pressed={on} onClick={() => set({ worries: on ? (a.worries ?? []).filter((x) => x !== w) : [...(a.worries ?? []), w] })}>{on && <Check />}{w}</button>; })}</div>
      {a.worries?.includes("기타") && <Text label="기타 고민" value={a.worryOther} onChange={(v) => set({ worryOther: v })} />}</>}
    {step === 7 && <><h2>입력하신 내용을 확인해 주세요.</h2>
      {answersSchema.safeParse(a).success ? <SummaryTable answers={answersSchema.parse(a)} /> : <p className="dx-help">빠진 답이 있어요. 앞 단계를 확인해 주세요.</p>}
      <p className="dx-help">다음 화면에서 상담 신청 정보를 받습니다.</p></>}
    {problem && <p className="dx-error" role="alert">{problem}</p>}
    <div className="dx-actions">
      {step > 0 && <Button variant="outline" size="lg" onClick={() => { setStep(step - 1); setProblem(""); }}><ArrowLeft /> 이전</Button>}
      <Button size="lg" variant={step === total - 1 ? "consultation" : "default"} onClick={next}>{step === total - 1 ? "진단 결과 보기" : "다음"} <ArrowRight /></Button>
    </div>
  </div>;
}

function SummaryTable({ answers }: { answers: DiagnosisAnswers }) {
  return <dl className="dx-summary">{summarize(answers).map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>;
}

function DiagnosisResult({ answers }: { answers: DiagnosisAnswers }) {
  const send = useServerFn(submitDiagnosis);
  const [f, setF] = useState({ name: "", phone: "", email: "", method: answers.method as string, region: answers.regionUndecided ? answers.homeRegion : [answers.sido, answers.sigungu].filter(Boolean).join(" "), date: "", time: "", message: "", interest: "상담 후 결정", consent: false, marketingConsent: false });
  const [problem, setProblem] = useState("");
  const m = useMutation({ mutationFn: (data: unknown) => send({ data: data as never }) });
  const upd = (p: Partial<typeof f>) => { setF((x) => ({ ...x, ...p })); setProblem(""); };

  if (m.isSuccess) return <div className="dx-card dx-done" role="status"><Check /><h2>상담 신청이 접수되었습니다.</h2><p>신청번호를 메모해 두세요. 결과 확인에 필요해요.</p><strong className="site-price">{m.data.applicationNumber}</strong><p><Link to="/application-status" className="underline">신청 결과 확인하기</Link></p><p>2일 안에 연락드릴게요. 예약 확정은 담당자가 연락드려 함께 정합니다.</p>
    <dl className="dx-summary"><div><dt>이름</dt><dd>{f.name}</dd></div><div><dt>연락처</dt><dd>{f.phone}</dd></div><div><dt>상담 방식</dt><dd>{f.method}</dd></div><div><dt>희망 일정</dt><dd>{[f.date, f.time].filter(Boolean).join(" ") || "상담 때 조율"}</dd></div></dl>
    <Button size="lg" asChild><Link to="/">처음 화면으로</Link></Button></div>;

  function submit() {
    if (!f.message.trim()) { setProblem("주요 상담 내용을 짧게 적어 주세요."); return; }
    const parsed = requestSchema.safeParse({ answers, ...f });
    if (!parsed.success) { setProblem(parsed.error.issues[0]?.message ?? "입력 내용을 확인해 주세요."); return; }
    m.mutate(parsed.data);
  }
  return <div className="dx-stack">
    <div className="dx-card"><p className="home-eyebrow"><ClipboardList className="inline size-5" /> 진단 결과 요약</p><h2>사장님의 상황을 이렇게 정리했어요.</h2>
      <SummaryTable answers={answers} />
      <h3>첫 상담 때 준비해 오시면 좋아요</h3><ul className="dx-topics">{preparationTopics(answers).map((t) => <li key={t}><Check />{t}</li>)}</ul>
      <p className="dx-help">이 결과는 입력하신 내용을 정리한 것입니다. 창업 성공 가능성을 판정하지 않으며, 실제 분석은 전문가가 상담 후 진행합니다.</p></div>
    <div className="dx-card"><h2>전문가 상담 신청</h2><Choices label="관심 서비스" options={["기본 상담", "맞춤 분석", "종합 분석", "지속 관리 및 실행 지원", "상담 후 결정"]} value={f.interest} onPick={v => upd({ interest: v })} />
      <Text label="이름" value={f.name} onChange={(v) => upd({ name: v })} />
      <Text label="연락처" type="tel" value={f.phone} placeholder="010-1234-5678" onChange={(v) => upd({ phone: v })} />
      <Text label="이메일 (선택)" type="email" value={f.email} onChange={(v) => upd({ email: v })} />
      <Choices label="상담 희망 방식" options={CONSULT_METHODS} value={f.method as never} onPick={(v) => upd({ method: v })} />
      <Text label="상담 희망 지역" value={f.region} onChange={(v) => upd({ region: v })} />
      <Text label="희망 상담 날짜 (미정이면 담당자와 조율)" type="date" value={f.date} onChange={(v) => upd({ date: v })} />
      <Choices label="상담 희망 시간 (선택)" options={CONSULT_TIMES} value={f.time as never} onPick={(v) => upd({ time: f.time === v ? "" : v })} />
      <label className="dx-field dx-text">주요 상담 내용<textarea rows={4} value={f.message} onChange={(e) => upd({ message: e.target.value })} /></label>
      <PrivacyNotice />
      <label className="consent-choice"><input type="checkbox" checked={f.consent} onChange={(e) => upd({ consent: e.target.checked })} /><span>개인정보 수집·이용에 동의합니다 (필수)</span></label>
      <MarketingConsent value={f.marketingConsent} onChange={v => upd({ marketingConsent: v })} />
      {(problem || m.isError) && <p className="dx-error" role="alert">{problem || "신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요."}</p>}
      <div className="dx-actions"><Button size="lg" variant="consultation" disabled={m.isPending} onClick={submit}>{m.isPending ? "보내는 중…" : "상담 신청하기"} <ArrowRight /></Button></div>
    </div>
  </div>;
}
