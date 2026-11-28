import { useState, type FormEvent } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site-shell";
import { serviceProductsQuery } from "@/lib/service-products-query";
import { DIAGNOSIS_STEPS } from "@/lib/diagnosis";
import { CONSULTATION_SCOPE, PROPOSED_SERVICE_PRICES } from "@/lib/consultation-scope";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, ShieldCheck, ChevronRight, MessageCircleQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitApplication } from "@/lib/applications.functions";
import { CONSULTATION_INTERESTS, quickConsultationInput, type ConsultationInterest } from "@/lib/quick-consultation";
import { DONE_MESSAGE, isValidPhone } from "@/lib/applications";
import consultationPhoto from "@/assets/business-consultation.jpg.asset.json";
import { BenefitSections, ComparisonSection, RealReviewsSection } from "@/components/homepage-additions";

const worries = ["내 상황에 맞는 업종은 무엇일까요?", "이 상권에서 장사가 될까요?", "창업에 필요한 돈과 남는 돈을 알고 싶어요."];
const ownerWorries = ["매출은 있는데 실제로 남는 돈이 적어요.", "재료비와 운영비를 어떻게 줄일까요?", "우리 가게를 앞으로 어떻게 운영하면 좋을까요?"];
const steps = ["창업 기초 진단", "전문가 상담", "맞춤형 창업 분석", "분석 보고서 제공", "실행 계획 수립", "선택형 지속 관리"];
const trust = ["객관적인 데이터 기반 분석", "고객 상황을 고려한 맞춤 상담", "분석 결과 및 비용의 투명한 공개", "개인정보 및 사업 정보 보호", "과장된 성공이나 수익을 약속하지 않는 정직함"];
const faqs = [
  { q: "꼭 창업을 해야 상담을 받을 수 있나요?", a: "아닙니다. 더 위드는 무조건 창업을 권하지 않습니다. 상황을 먼저 살펴보고, 시작하지 않는 것이 낫다면 그렇게 솔직하게 말씀드립니다." },
  { q: "자금 규모를 아직 모르는데 진단할 수 있나요?", a: "네. 금액을 모르시면 '아직 결정하지 않음'을 고르시면 됩니다. 상담 때 함께 정리해 드립니다." },
  { q: "멀리 살아도 상담이 되나요?", a: "경기·수도권에서는 대면 상담을, 전국에서는 온라인 상담을 받으실 수 있습니다." },
  { q: "비용은 얼마인가요?", a: "무료 기초 진단과 첫 상담의 상황 확인·방향 안내까지 무료입니다. 기본 상담의 추가 진행과 상세 분석·보고서 등은 범위와 비용을 안내하고 동의를 받은 뒤 진행합니다. 안내된 시작 가격은 초기 운영 제안으로, 실제 판매가는 아직 확정되지 않았습니다." },
  { q: "진단 결과로 성공 여부를 알려 주나요?", a: "진단은 입력하신 내용을 정리해 상담을 준비하는 단계입니다. 성공 가능성을 자동으로 판정하지 않고, 전문가가 직접 분석합니다." },
];

export function Homepage() {
  const products = useSuspenseQuery(serviceProductsQuery);
  return <SiteShell>
    <section className="home-hero" data-home-section="첫화면" aria-labelledby="home-title">
      <img src={consultationPhoto.url} alt="사업 자료를 함께 살펴보는 상담 안내 이미지" className="home-hero-photo" fetchPriority="high" />
      <div className="home-container home-hero-inner">
        <p className="home-eyebrow">더 위드 | 사장님나침반</p>
        <h1 id="home-title" className="home-offer-name">더 위드 창업·경영 맞춤 분석 서비스</h1>
        <h2 className="home-main-message">창업은 감으로 하지 말고,<br /><span>경영은 혼자 고민하지 마세요.</span></h2>
        <p className="home-hero-description">창업 준비부터 매장 운영까지 객관적인 분석과 현실적인 실행 방향을 함께 고민합니다.</p>
        <p className="home-hero-price">무료 기초 진단 후 기본 상담 및 선택형 분석 서비스</p>
        <div className="site-button-row"><Button variant="consultation" size="lg" asChild><Link to="/diagnosis">무료 기초 진단 시작하기 <ArrowRight /></Link></Button><Button variant="outline" size="lg" asChild><a href="#consultation">전문가 상담 신청</a></Button></div>
        <p className="home-hero-note"><ShieldCheck /> 회원가입 없이 바로 시작할 수 있어요.</p>
      </div>
    </section>
    <section className="home-section site-alt" data-home-section="공감" aria-labelledby="worry-title"><div className="home-container">
      <p className="home-eyebrow">이런 고민, 혼자 하고 계신가요?</p><h2 id="worry-title">시작할 때도, 운영할 때도 함께 고민합니다.</h2>
      <div className="home-worry-group"><h3>예비창업자의 고민</h3><div className="site-worry-grid">{worries.map((w) => <article key={w} className="site-worry"><MessageCircleQuestion /><p>{w}</p></article>)}</div></div>
      <div className="home-worry-group"><h3>기존 자영업자의 고민</h3><div className="site-worry-grid">{ownerWorries.map((w) => <article key={w} className="site-worry"><MessageCircleQuestion /><p>{w}</p></article>)}</div></div>
    </div></section>
    <section id="services" data-home-section="해결" aria-label="내 사업에 맞는 해결 방법"><BenefitSections /></section>
    <section data-home-section="차별점" aria-labelledby="trust-title">
      <div className="home-section site-alt"><div className="home-container"><p className="home-eyebrow">더 위드의 약속</p><h2 id="trust-title">무조건 시작하라고 권하지 않습니다.</h2><p>내 상황에 맞는 선택인지 먼저 살펴보고, 가능성과 현실적인 위험을 함께 안내합니다.</p><ul className="site-trust">{trust.map((t) => <li key={t}><ShieldCheck />{t}</li>)}</ul></div></div>
      <ComparisonSection />
    </section>
    <section data-home-section="신뢰" aria-labelledby="faq-title">
      <div className="home-section"><div className="home-container site-narrow"><p className="home-eyebrow">자주 묻는 질문</p><h2 id="faq-title">궁금한 점을 먼저 확인하세요.</h2><div className="site-faq">{faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div></div>
      <RealReviewsSection />
      <div className="home-section home-about"><div className="home-container site-narrow"><p className="home-eyebrow">더 위드 | 사장님나침반</p><h2>사장님의 시선에서 함께 계산하고 점검합니다.</h2><p className="home-about-message">혼자 고민하지 마세요. 창업을 준비하는 분과 가게를 운영하는 사장님이 객관적인 자료로 판단하고 실행 방향을 찾도록 함께하겠습니다.</p><p className="text-muted-foreground">과장된 성공 약속 대신, 확인할 수 있는 자료와 내 상황을 바탕으로 이야기합니다.</p></div></div>
    </section>
    <section data-home-section="구매안내" aria-labelledby="product-title">
      <div className="home-section"><div className="home-container"><p className="home-eyebrow">서비스 이용 안내</p><h2 id="product-title">무료로 상황을 확인하고, 필요한 서비스만 선택하세요.</h2><ConsultationScope /><ProposedPricing /><details className="home-product-details"><summary>현재 등록된 서비스의 상세 내용 보기</summary><ProductGrid products={products.data.products} error={products.data.error} onRetry={() => void products.refetch()} /></details><p className="site-lead">경기·수도권 대면 상담 및 전국 온라인 상담</p><div className="site-button-row"><Button variant="consultation" size="lg" asChild><Link to="/diagnosis">무료 기초 진단 시작하기 <ArrowRight /></Link></Button><Button variant="outline" size="lg" asChild><a href="#consultation">전문가 상담 신청</a></Button></div></div></div>
      <div id="process" className="home-section site-alt"><div className="home-container"><p className="home-eyebrow">서비스 이용 절차 · {steps.length}단계</p><h2>진단부터 선택형 관리까지, 함께하는 순서입니다.</h2><p className="text-muted-foreground">전체 서비스 이용 순서는 {steps.length}단계입니다. 첫 단계의 무료 기초 진단은 {DIAGNOSIS_STEPS.length}단계 질문(마지막 입력 확인 포함)입니다. 진단 후 상담 범위와 비용을 안내하고 고객 동의를 받은 뒤 유료 서비스를 진행합니다.</p><ol className="site-steps">{steps.map((s, i) => <li key={s}><span>{i + 1}단계</span><strong>{s}</strong></li>)}</ol></div></div>
      <div id="consultation" className="home-consultation home-section"><div className="home-container home-consultation-inner"><div><p className="home-eyebrow">첫걸음은 가볍게</p><h2>전문가 상담 신청</h2><p className="text-muted-foreground">자료가 없어도 괜찮아요. 상황 확인과 방향 안내는 무료이며, 추가 유료 서비스는 범위와 비용에 동의하신 뒤에만 진행합니다.</p><div className="home-contact-note"><Check /> 회원가입 없이 신청<Check /> 상황 확인·방향 안내 무료</div><Button variant="link" className="p-0" asChild><Link to="/diagnosis">{DIAGNOSIS_STEPS.length}단계 무료 기초 진단 시작하기 <ChevronRight /></Link></Button></div><QuickConsultationForm /></div></div>
    </section>
    <div className="home-mobile-bar"><Button variant="consultation" size="lg" asChild><a href="#consultation">전문가 상담 신청 <ArrowRight /></a></Button></div>
  </SiteShell>;
}

export function ProposedPricing() {
  return <div className="home-proposed-pricing"><p className="site-sample-badge" role="note">초기 운영을 위한 제안 가격입니다. 실제 판매가는 아직 확정되지 않았으며 결제 금액이 아닙니다.</p><div className="site-product-grid"><article className="home-service-card"><h3>무료 기초 진단</h3><p>창업 상황을 정리하고 상담 방향을 확인합니다.</p><p className="site-price">무료</p></article>{PROPOSED_SERVICE_PRICES.map((p) => <article className="home-service-card" key={p.key}><h3>{p.name}</h3><p>권장 시작 가격 · 미확정</p><p className="site-price">{p.monthly ? "월 " : ""}{p.amount.toLocaleString("ko-KR")}원{p.startingFrom ? "부터" : ""}</p><p>상담 후 제공 범위와 실제 비용을 안내합니다.</p></article>)}</div></div>;
}

export function ConsultationScope() {
  return <div className="site-lead"><p><strong>{CONSULTATION_SCOPE.initialDirection.paid ? "유료" : "무료"} 안내</strong> · 창업 기초 진단, 첫 상담에서 현재 고민 확인과 준비 방향 안내.</p><p><strong>{CONSULTATION_SCOPE.detailedAnalysis.paid ? "유료" : "무료"} 추가 서비스</strong> · 상세 자료 분석, 맞춤 보고서, 실행 계획 지원, 현장 동행, 지속 관리. 진행 전 필요한 범위와 견적을 안내하고 동의 후 시작합니다.</p></div>;
}

export function ProductGrid({ products, error, onRetry }: { products?: { id: string; name: string; summary: string; details: string; price_label: string }[] | undefined; error: boolean; onRetry: () => void }) {
  if (error) return <p className="text-muted-foreground" role="alert">상품 안내를 불러오지 못했습니다. <Button variant="link" onClick={onRetry}>다시 불러오기</Button></p>;
  if (!products?.length) return <p className="text-muted-foreground">상품 안내를 준비하고 있어요. 상담 때 자세히 안내해 드릴게요.</p>;
  return <div className="site-product-grid">{products.map((p) => <article key={p.id} className="home-service-card">
    <h3>{p.name}</h3><p>{p.summary}</p>
    <ul className="site-product-details">{p.details.split("·").map((d) => d.trim()).filter(Boolean).map((d) => <li key={d}><Check />{d}</li>)}</ul>
    <p className="site-price">{p.price_label}</p>
    <Button variant="outline" asChild><Link to="/diagnosis">이 서비스로 상담받기</Link></Button>
  </article>)}</div>;
}

function QuickConsultationForm() {
  const submit = useServerFn(submitApplication);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState<ConsultationInterest>("신규창업");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [number, setNumber] = useState("");
  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = await submit({ data: quickConsultationInput(name, phone, interest, consent) });
      setNumber(result.applicationNumber);
    } catch { setError("신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
    finally { setBusy(false); }
  }
  if (number) return <div className="home-form-done" role="status"><Check /><h3>{DONE_MESSAGE}</h3><p>신청번호</p><strong>{number}</strong><p>신청번호를 메모해 두세요.<br />결과 확인에 필요해요.</p><Button asChild size="lg"><Link to="/application-status">신청 결과 확인하기 <ArrowRight /></Link></Button></div>;
  return <form onSubmit={send} className="home-quick-form" aria-label="간편 상담 신청">
    <div className="home-form-row"><label>성함<input required maxLength={50} autoComplete="name" placeholder="성함을 알려주세요" value={name} onChange={(e) => setName(e.target.value)} /></label><label>연락처<input required type="tel" autoComplete="tel" maxLength={13} placeholder="010-1234-5678" value={phone} onChange={(e) => setPhone(e.target.value)} /></label></div>
    {phone && !isValidPhone(phone) && <p className="text-destructive" role="alert">연락처를 다시 확인해 주세요.</p>}
    <fieldset><legend>관심 분야</legend><div className="home-interest-options">{CONSULTATION_INTERESTS.map((option) => <Button key={option} type="button" variant={interest === option ? "secondary" : "outline"} aria-pressed={interest === option} onClick={() => setInterest(option)}>{interest === option && <Check />}{option}</Button>)}</div></fieldset>
    <p className="home-privacy-note">이름·연락처·관심 분야는 상담 확인 연락에만 사용하며, 상담 종료 후 1년간 보관합니다.</p>
    <label className="home-consent"><input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />개인정보 수집·이용에 동의합니다 (필수)</label>
    {error && <p className="text-destructive" role="alert">{error}</p>}
    <Button variant="consultation" size="lg" className="w-full" type="submit" disabled={busy || !consent || !name.trim() || !isValidPhone(phone)}>{busy ? "신청을 보내고 있어요…" : "전문가 상담 신청하기"}<ArrowRight /></Button>
  </form>;
}