import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, ArrowRight, Phone } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { SERVICE_CONTACT } from "@/lib/consultation-scope";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "문의 창구 | 더 위드 사장님나침반" },
    { name: "description", content: "더 위드 사장님나침반 상담 신청과 개인정보 문의, 카카오톡 채널 준비 현황을 확인하세요." },
    { property: "og:title", content: "문의 창구 | 더 위드 사장님나침반" },
    { property: "og:description", content: "창업과 경영 고민을 상담 신청 또는 관리자 문의로 남겨 주세요." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Contact,
});

function Contact() {
  return <SiteShell><section className="home-section"><div className="home-container site-narrow space-y-8">
    <p className="home-eyebrow">더 위드 | 사장님나침반</p><h1 className="site-page-title">무엇이 궁금하신가요?</h1>
    <section className="legal-section"><h2><MessageCircle className="inline size-6" /> 카카오톡 문의·정보 안내</h2><p>‘더 위드 / 사장님나침반’ 카카오톡 채널은 아직 개설되지 않았습니다. 개설 후 이 페이지에서 바로 연결해 드릴게요.</p><p className="text-muted-foreground">현재 카카오톡 문의와 자동 정보 발송은 이용할 수 없습니다. 지금은 상담 신청 또는 아래 관리자 문의를 이용해 주세요.</p><p>이 문의 페이지 주소: <a className="text-primary underline break-all" href="https://little-business-oracle.lovable.app/contact">little-business-oracle.lovable.app/contact</a></p></section>
    <section className="legal-section"><h2>창업·경영 상담 신청</h2><p>자료가 없어도 괜찮아요. 현재 고민을 남겨 주시면 확인 후 연락드릴게요.</p><Button variant="consultation" size="lg" asChild><Link to="/" hash="consultation">간편 상담 신청 <ArrowRight /></Link></Button></section>
    <section className="legal-section"><h2>관리자 문의</h2><p>상담 문의, 개인정보 열람·삭제 요청과 마케팅 수신 동의 철회를 받습니다.</p><Button variant="outline" size="lg" asChild><a href={SERVICE_CONTACT.href}><Phone /> {SERVICE_CONTACT.phone}</a></Button><Link to="/privacy" className="text-primary underline">개인정보 처리 안내·동의 내용서</Link></section>
  </div></section></SiteShell>;
}