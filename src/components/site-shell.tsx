import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Menu, Settings, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { useBusinessState } from "@/components/business-context";
import { SERVICE_CONTACT } from "@/lib/consultation-scope";
import { SignOutButton, SmsIntakeButton } from "@/components/sign-out-button";
import { PageBackBar, PageNextStep } from "@/components/page-nav";
import { FOOTER_LINKS, MEMBER_MENU, PUBLIC_MENU } from "@/lib/site-navigation";

/** Shared public header and footer for the customer-facing site. */
export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const { user, isOperator } = useBusinessState();
  const close = () => { setMenu(false); setOpenSub(null); };
  return (
    <div className="compass-home">
      <header className="home-header">
        <div className="home-container home-header-inner">
          <Link to="/" className="home-brand"><BrandLogo /><span>더 위드 <span className="home-brand-separator">|</span> 사장님나침반</span></Link>
          <nav className={menu ? "home-navigation open" : "home-navigation"} aria-label="주요 메뉴">
            {PUBLIC_MENU.map((m) => (
              <div className="home-nav-group" key={m.to}>
                <Link to={m.to} onClick={close}>{m.label}</Link>
                {m.children.length > 0 && (
                  <>
                    <button type="button" className="home-nav-expand" aria-label={`${m.label} 하위 메뉴 ${openSub === m.to ? "닫기" : "열기"}`} aria-expanded={openSub === m.to} onClick={() => setOpenSub(openSub === m.to ? null : m.to)}>
                      <ChevronDown size={18} />
                    </button>
                    <div className={openSub === m.to ? "home-nav-sub open" : "home-nav-sub"}>
                      {m.children.map((c) => <Link key={c.label} to={c.to} onClick={close}>{c.label}</Link>)}
                    </div>
                  </>
                )}
              </div>
            ))}
            {user && !isOperator && MEMBER_MENU.map((m) => <Link key={m.to} to={m.to} onClick={close}>{m.label}</Link>)}
            {!isOperator && <Link to="/application-status" onClick={close}>신청 결과 조회</Link>}
            {!isOperator && <Link to="/contact" onClick={close}>문의하기</Link>}
            {!user && <Link to="/auth" onClick={close}>로그인</Link>}
            {user && <SignOutButton onDone={close} />}
            {isOperator ? (
              <Button variant="outline" className="home-nav-apply" asChild><Link to="/dashboard" onClick={close}><Settings /> 관리자 모드</Link></Button>
            ) : (
              <Button variant="consultation" className="home-nav-apply" asChild><Link to="/consulting-apply" onClick={close}>무료 1:1 상담 신청 <ArrowRight /></Link></Button>
            )}
          </nav>
          <Button variant="ghost" size="icon" className="home-menu-toggle" aria-label={menu ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button>
        </div>
      </header>
      <main><PageBackBar />{children}<PageNextStep /></main>
      {!isOperator && <SmsIntakeButton />}
      <footer className="home-footer"><div className="home-container">
        <Link to="/" className="home-brand"><BrandLogo /><span>더 위드 | 사장님나침반</span></Link>
        <p>창업의 시작부터 경영의 성장까지, 더 위드가 함께합니다.</p>
        <div>{FOOTER_LINKS.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}</div>
        <p className="site-footer-note">경기·수도권 대면 상담 · 전국 온라인 상담 · 사업 분석 자료는 상담 목적으로만 사용하며, 마케팅 안내는 별도 선택 동의를 받습니다.</p>
        <p className="site-footer-note">상담 중에는 전화를 바로 받기 어려울 수 있어요. 문자를 남겨 주시면 접수 순서대로 1~2일 안에 연락드립니다.</p>
        <p className="site-footer-note">상담 문의·개인정보 삭제 요청: {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="underline">{SERVICE_CONTACT.phone}</a></p>
      </div></footer>
    </div>
  );
}
