import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, ChartNoAxesCombined, MapPin, Handshake, ShieldCheck, Coins, Clock3, Menu, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { useBusinessState } from "@/components/business-context";
import { submitApplication } from "@/lib/applications.functions";
import { CONSULTATION_INTERESTS, quickConsultationInput, type ConsultationInterest } from "@/lib/quick-consultation";
import { DONE_MESSAGE, isValidPhone } from "@/lib/applications";
import consultationPhoto from "@/assets/business-consultation.jpg.asset.json";

const services = [
  { icon: MapPin, title: "상권·입지 분석", description: "좋아 보이는 자리보다, 내 손님이 있는 자리인지 함께 살펴봅니다.", note: "상권 흐름 · 고객 · 입지 점검" },
  { icon: ChartNoAxesCombined, title: "고정비·수익성 진단", description: "얼마를 벌어야 얼마가 남을까요? 시작 전에 숫자부터 짚어봅니다.", note: "고정비 · 원가 · 손익분기점" },
  { icon: Handshake, title: "양도양수·창업 동행", description: "가게 인수부터 첫 영업까지, 중요한 결정을 혼자 하지 않도록 돕습니다.", note: "가게 인수 · 창업 준비 · 운영 점검" },
];

export function Homepage() {
  const [menu, setMenu] = useState(false);
  const { user, isOperator } = useBusinessState();
  return (
    <div className="compass-home">
      <header className="home-header">
        <div className="home-container home-header-inner">
          <Link to="/" className="home-brand"><BrandLogo /><span>더 위드 <span className="home-brand-separator">:</span> 사장님나침반</span></Link>
          <nav className={menu ? "home-navigation open" : "home-navigation"} aria-label="주요 메뉴">
            <a href="#services" onClick={() => setMenu(false)}>서비스 안내</a>
            <a href="#about" onClick={() => setMenu(false)}>더 위드 소개</a>
            <Link to={user ? (isOperator ? "/dashboard" : "/assistant") : "/auth"}>{user ? "내 상담 공간" : "로그인"}</Link>
          </nav>
          <Button variant="consultation" className="home-nav-cta" asChild><a href="#consultation">무료 상담 신청 <ArrowRight /></a></Button>
          <Button variant="ghost" size="icon" className="home-menu-toggle" aria-label={menu ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button>
        </div>
      </header>
      <main>
        <section className="home-hero" aria-labelledby="home-title">
          <img src={consultationPhoto.url} alt="밝은 가게에서 매출 자료를 함께 살펴보는 상담 장면" className="home-hero-photo" fetchPriority="high" />
          <div className="home-container home-hero-inner">
            <p className="home-eyebrow">사장님의 새로운 시작, 함께 가는 길</p>
            <h1 id="home-title">더 위드 : 사장님나침반</h1>
            <h2>막막한 인생 2막 창업,<br />데이터와 현장 경험으로<br /><span>안전한 길을 안내합니다.</span></h2>
            <p className="home-hero-description">처음이라 몰라도 괜찮습니다.<br />내 가게에 맞는 답을, 사장님의 눈높이에서 찾겠습니다.</p>
            <Button variant="consultation" size="lg" asChild><a href="#consultation">내 아이템 무료 진단하기 <ArrowRight /></a></Button>
            <p className="home-hero-note"><ShieldCheck /> 부담 없이 상담하세요. 회원가입은 필요 없어요.</p>
          </div>
        </section>
        <section id="services" className="home-services home-section">
          <div className="home-container">
            <div className="home-section-heading"><div><p className="home-eyebrow">사장님에게 꼭 필요한 세 가지</p><h2>감이 아닌 근거로,<br className="home-mobile-break" /> 든든하게 시작하세요.</h2></div><p>준비부터 운영까지<br />지금의 고민에 맞춰 함께합니다.</p></div>
            <div className="home-service-grid">{services.map((service, index) => <article className="home-service-card" key={service.title}>
              <div className="home-service-top"><span className="home-service-icon"><service.icon /></span><span className="home-service-number">0{index + 1}</span></div>
              <h3>{service.title}</h3><p>{service.description}</p><div className="home-service-bottom"><span>{service.note}</span><Button variant="ghost" size="icon-sm" asChild><a href="#consultation" aria-label={`${service.title} 상담 신청`}><ArrowRight /></a></Button></div>
            </article>)}</div>
          </div>
        </section>
        <section className="home-analysis home-section" aria-labelledby="analysis-title"><div className="home-container">
          <div className="home-section-heading"><div><p className="home-eyebrow">시작하기 전, 숫자로 한 번 더</p><h2 id="analysis-title">내 가게의 현실을 한눈에.</h2></div><p>매출만큼 중요한 비용과 시간,<br />빠뜨리지 않고 함께 점검합니다.</p></div>
          <div className="home-metric-grid">
            {[{ icon: Coins, title: "예상 월 고정비", value: "매달 나가는 돈", note: "임대료 · 인건비 · 관리비" }, { icon: ChartNoAxesCombined, title: "손익분기점", value: "적자를 벗어나는 매출", note: "고정비와 원가를 함께 확인" }, { icon: Clock3, title: "주당 근무시간", value: "내가 지킬 수 있는 일상", note: "영업시간 · 준비시간 · 휴무" }].map((item) => <article className="home-metric" key={item.title}><div><item.icon /><span>{item.title}</span></div><h3>{item.value}</h3><p>{item.note}</p><span className="home-metric-status">상담 후 내 자료로 확인</span></article>)}
          </div>
          <p className="home-analysis-note"><ShieldCheck /> 실제 자료 없이 예상 금액이나 수익을 단정하지 않습니다.</p>
        </div></section>
        <section id="about" className="home-about home-section"><div className="home-container home-about-inner">
          <div className="home-about-mark"><BrandLogo /><span>함께 계산하고,<br />함께 나아갑니다.</span></div>
          <div><p className="home-eyebrow">더 위드가 사장님께 드리는 약속</p><h2>혼자 고민하지 마세요.</h2><p className="home-about-message">현장을 직접 겪어본 동반자가<br />사장님의 시선에서 함께 계산하고 점검합니다.</p><p className="text-muted-foreground">큰 결심에 앞서 작은 질문부터 들려주세요.<br />사장님의 다음 걸음이 조금 더 단단해지도록 함께하겠습니다.</p><Button variant="default" size="lg" asChild><a href="#consultation">내 고민 이야기하기 <ArrowRight /></a></Button></div>
        </div></section>
        <section id="consultation" className="home-consultation home-section"><div className="home-container home-consultation-inner">
          <div><p className="home-eyebrow">첫걸음은 가볍게</p><h2>어떤 고민이 있으세요?<br />편하게 남겨주세요.</h2><p className="text-muted-foreground">자료가 없어도 괜찮아요.<br />상담 때 함께 정리해 드립니다.</p><div className="home-contact-note"><Check /> 회원가입 없이 신청<Check /> 첫 상담 무료</div><Button variant="link" className="p-0" asChild><Link to="/consulting-apply">분야별 자세한 컨설팅 신청 <ChevronRight /></Link></Button></div>
          <QuickConsultationForm />
        </div></section>
      </main>
      <footer className="home-footer"><div className="home-container"><Link to="/" className="home-brand"><BrandLogo /><span>더 위드 : 사장님나침반</span></Link><p>사장님의 결정에 근거를, 새로운 시작에 동반자를.</p><div><Link to="/application-status">신청 결과 확인</Link><Link to="/lectures-apply">강의 신청</Link><Link to="/support">지원사업</Link></div></div></footer>
      <div className="home-mobile-bar"><Button variant="consultation" size="lg" asChild><a href="#consultation">간편 상담 예약 <ArrowRight /></a></Button></div>
    </div>
  );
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
    <Button variant="consultation" size="lg" className="w-full" type="submit" disabled={busy || !consent || !name.trim() || !isValidPhone(phone)}>{busy ? "신청을 보내고 있어요…" : "무료 상담 신청하기"}<ArrowRight /></Button>
  </form>;
}