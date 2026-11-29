import { GUEST_ENTRY } from "@/components/guest/guest-nav";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MemberAuth } from "@/components/member-auth";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import alleyPhoto from "@/assets/business-consultation.jpg.asset.json";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 — 로그인·회원가입" },
      { name: "description", content: "사장님의 길을 함께 밝히는 더 위드 사장님나침반. 로그인하고 경영·창업 상담을 이어가세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 — 로그인·회원가입" },
      { property: "og:description", content: "막막한 장사의 길, 사장님의 나침반이 되어 함께 걷습니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  return (
    <main className="lantern-auth">
      <header className="lantern-header">
        <Link to="/" className="lantern-brand" aria-label="더 위드 사장님나침반 홈">
          <BrandLogo className="lantern-header-logo" />
          <span>더 위드 <span className="lantern-brand-divider">:</span> 사장님나침반</span>
        </Link>
        <Button variant="ghost" asChild>
          <Link to="/consulting-apply">컨설팅 신청 <ArrowUpRight size={18} /></Link>
        </Button>
      </header>
      <section className="lantern-hero" aria-labelledby="lantern-title">
        <img className="lantern-hero-photo" src={alleyPhoto.url} alt="사장님과 상담자가 함께 사업 자료를 점검하는 장면" fetchPriority="high" />
        <div className="lantern-hero-copy">
          <p className="lantern-eyebrow">사장님의 든든한 동반자</p>
          <h1 id="lantern-title"><span>더 위드</span><span>사장님나침반</span></h1>
          <p>막막한 장사의 길,<br />나침반이 되어 함께 걷겠습니다.</p>
        </div>
      </section>
      <section className="lantern-member-section" aria-label="회원 계정">
        <div className="member-page-content">
          <MemberAuth />
          <div className="lantern-guest">
            <Button variant="secondary" className="lantern-guest-button" asChild>
              <Link to={GUEST_ENTRY.to}>{GUEST_ENTRY.label} <ArrowUpRight size={18} /></Link>
            </Button>
            <p>기관 체험에는 가상 자료만 표시됩니다.</p>
            <p>아직 회원이 아니어도 괜찮아요.</p>
            <Button variant="outline" className="lantern-guest-button" asChild>
              <Link to="/consulting-apply">회원가입 없이 컨설팅 신청 <ArrowUpRight size={18} /></Link>
            </Button>
          </div>
          <Button variant="link" className="lantern-return" asChild>
            <Link to="/"><ArrowLeft size={16} />홈으로 돌아가기</Link>
          </Button>
        </div>
      </section>
      <footer className="lantern-footer">더 위드 : 사장님나침반</footer>
    </main>
  );
}