import { useState } from 'react';
import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { ArrowLeft, BarChart3, ClipboardList, Compass, FileText, Menu, Package, RotateCcw, TrendingUp, Users, X } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import { useGuest } from './guest-context';
import { GUEST_ANALYSIS_MENU, GUEST_MENU } from './guest-nav';
const icons = [BarChart3, Compass, ClipboardList];
const analysisIcons = [TrendingUp, Package, FileText, Users];
export function GuestShell() {
  const [menu, setMenu] = useState(false);
  const path = useRouterState({ select: s => s.location.pathname });
  const { reset } = useGuest();
  return <div className="guest-shell">
    <aside className="guest-sidebar"><div className="flex items-center justify-between gap-3"><Link to="/guest" className="guest-brand"><BrandLogo /><span>더 위드<br /><strong>사장님나침반</strong></span></Link><Button variant="ghost" size="icon" className="guest-menu-toggle" aria-label={menu ? '기관 메뉴 닫기' : '기관 메뉴 열기'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button></div><p className="text-muted-foreground">기관 제출용 관리자 체험</p><div className={menu ? 'guest-nav-wrap open' : 'guest-nav-wrap'}><nav aria-label="기관 게스트 메뉴">{GUEST_MENU.map((n, i) => { const Icon = icons[i] ?? BarChart3; return <Button key={n.to} variant={path === n.to ? 'secondary' : 'ghost'} className="w-full justify-start" asChild><Link to={n.to} onClick={() => setMenu(false)}><Icon />{n.label}</Link></Button>; })}<p className="mt-3 px-3 text-sm font-bold text-muted-foreground">가상 업체 분석</p>{GUEST_ANALYSIS_MENU.map((n, i) => { const Icon = analysisIcons[i] ?? TrendingUp; return <Button key={n.to} variant={path === n.to ? 'secondary' : 'ghost'} className="w-full justify-start" asChild><Link to={n.to} onClick={() => setMenu(false)}><Icon />{n.label}</Link></Button>; })}</nav><Button variant="outline" onClick={() => { if (window.confirm('가상 자료의 체험 내용을 처음 상태로 되돌릴까요?')) reset(); }}><RotateCcw />체험 초기화</Button><Button variant="ghost" asChild><Link to="/auth"><ArrowLeft />게스트 모드 나가기</Link></Button></div></aside>
    <main className="guest-main"><div className="guest-notice" role="note"><strong>기관 심사용 게스트 모드 · 가상 데이터</strong><span>실제 고객·실적이 아닙니다. 변경은 이 브라우저의 체험에만 반영됩니다.</span></div><Outlet /></main>
  </div>;
}
