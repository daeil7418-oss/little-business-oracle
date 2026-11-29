import { useEffect, useState } from "react";
import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUp, ChevronRight, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const PAGE_LABELS: Record<string, string> = {
  "/about": "더 위드 소개", "/services": "서비스 소개", "/pricing": "서비스·비용 안내",
  "/diagnosis": "내 가게 무료 진단", "/consulting-apply": "컨설팅 신청", "/lectures-apply": "강의 신청",
  "/assistant": "사장님 AI 비서", "/reviews": "고객 후기", "/faq": "자주 묻는 질문",
};
const NEXT_STEP: Record<string, { to: string; label: string }> = {
  "/about": { to: "/services", label: "서비스 소개 보러 가기" },
  "/services": { to: "/pricing", label: "서비스·비용 확인하기" },
  "/pricing": { to: "/diagnosis", label: "내 가게 무료 진단 시작하기" },
  "/diagnosis": { to: "/consulting-apply", label: "전문가 1:1 상담 신청하기" },
};

/** Back button and location trail shown at the top of customer pages. */
export function PageBackBar() {
  const { pathname } = useLocation();
  const router = useRouter();
  if (pathname === "/") return null;
  const label = PAGE_LABELS[pathname];
  const back = () => (window.history.length > 1 ? router.history.back() : router.navigate({ to: "/" }));
  return (
    <div className="home-container page-back-bar">
      <Button variant="outline" size="sm" onClick={back}><ArrowLeft /> 이전 화면</Button>
      <nav aria-label="현재 위치" className="page-trail">
        <Link to="/"><Home size={14} /> 홈</Link>
        {label && <><ChevronRight size={14} /><span>{label}</span></>}
      </nav>
    </div>
  );
}

/** Next-step link at the bottom of a page plus a floating back-to-top button. */
export function PageNextStep() {
  const { pathname } = useLocation();
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const next = NEXT_STEP[pathname];
  return (
    <>
      {next && (
        <div className="home-container page-next-step">
          <Button variant="consultation" size="lg" asChild><Link to={next.to}>다음: {next.label} <ArrowRight /></Link></Button>
        </div>
      )}
      {showTop && (
        <button type="button" className="page-top-button" aria-label="맨 위로" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <ArrowUp size={20} /><span>맨 위로</span>
        </button>
      )}
    </>
  );
}
