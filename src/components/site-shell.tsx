import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { useBusinessState } from "@/components/business-context";
import { SERVICE_CONTACT } from "@/lib/consultation-scope";

/** Shared public header and footer for the customer-facing site. */
export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const { user, isOperator } = useBusinessState();
  const close = () => setMenu(false);
  return (
    <div className="compass-home">
      <header className="home-header">
        <div className="home-container home-header-inner">
          <Link to="/" className="home-brand"><BrandLogo /><span>더 위드 <span className="home-brand-separator">|</span> 사장님나침반</span></Link>
          <nav className={menu ? "home-navigation open" : "home-navigation"} aria-label="주요 메뉴">
            <Link to="/" onClick={close}>홈</Link>
            <Link to="/services" onClick={close}>서비스 소개</Link>
            <Link to="/diagnosis" onClick={close}>창업 진단</Link>
            <Link to="/" hash="process" onClick={close}>이용 절차</Link>
            <Link to="/" hash="consultation" onClick={close}>상담 신청</Link>
            {user ? <Link to={isOperator ? "/admin/diagnostics" : "/checklist"} onClick={close}>{isOperator ? "관리자" : "내 준비 현황"}</Link> : <Link to="/auth" onClick={close}>로그인 / 회원가입</Link>}
          </nav>
          <Button variant="consultation" className="home-nav-cta" asChild><Link to="/diagnosis">무료 진단 <ArrowRight /></Link></Button>
          <Button variant="ghost" size="icon" className="home-menu-toggle" aria-label={menu ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="home-footer"><div className="home-container">
        <Link to="/" className="home-brand"><BrandLogo /><span>더 위드 | 사장님나침반</span></Link>
        <p>창업의 시작부터 경영의 성장까지, 더 위드가 함께합니다.</p>
        <Button variant="outline" asChild><Link to="/guest">기관 운영자 · 관리자 게스트 체험 <ArrowRight /></Link></Button>
        <div><Link to="/services">서비스 소개</Link><Link to="/diagnosis">창업 기초 진단</Link><Link to="/analysis-example">분석 예시</Link><Link to="/checklist">실행 체크리스트</Link><Link to="/application-status">신청 결과 확인</Link><Link to="/pricing">가격 안내</Link><Link to="/faq">자주 묻는 질문</Link><Link to="/about">더 위드 소개</Link><Link to="/privacy">개인정보 처리 안내</Link><Link to="/terms">이용 안내·약관 확인</Link></div>
        <p className="site-footer-note">경기·수도권 대면 상담 · 전국 온라인 상담 · 사업 분석 자료는 상담 목적으로만 사용하며, 마케팅 안내는 별도 선택 동의를 받습니다.</p>
        <p className="site-footer-note">상담 문의·개인정보 삭제 요청: {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="underline">{SERVICE_CONTACT.phone}</a></p>
        <Button variant="outline" asChild><Link to="/contact">더 위드 · 사장님나침반 문의</Link></Button>
      </div></footer>
    </div>
  );
}
