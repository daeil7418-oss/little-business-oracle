import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, ArrowRight, Phone } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { SERVICE_CONTACT } from "@/lib/consultation-scope";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "문의 창구 | 더 위드 사장님나침반" },
    { name: "description", content: "더 위드 사장님나침반 온라인 상담 접수와 문자 문의 방법을 확인하세요." },
    { property: "og:title", content: "문의 창구 | 더 위드 사장님나침반" },
    { property: "og:description", content: "창업과 경영 고민을 온라인 상담 신청 또는 문자로 남겨 주세요." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Contact,
});

function Contact() {
  return <SiteShell><section className="home-section"><div className="home-container site-narrow space-y-8">
    <p className="home-eyebrow">더 위드 | 사장님나침반</p><h1 className="site-page-title">무엇이 궁금하신가요?</h1>
    <section className="legal-section"><h2>24시간 온라인 상담 접수</h2><p>자료가 없어도 괜찮아요. 현재 고민을 남겨 주시면 접수 순서대로 확인 후 연락드립니다.</p><Button variant="consultation" size="lg" asChild><Link to="/consulting-apply">간편 상담 신청 <ArrowRight /></Link></Button></section>
    <section className="legal-section"><h2><Phone className="inline size-6" /> 문자·전화 문의</h2><p>상담 및 현장 분석 중에는 즉시 통화가 어려울 수 있습니다. 문자를 남겨 주시면 접수 순서대로 1~2일 안에 직접 연락드립니다.</p><p>상담 문의, 개인정보 열람·삭제 요청과 마케팅 수신 동의 철회도 이 번호로 받습니다.</p><Button variant="outline" size="lg" asChild><a href={SERVICE_CONTACT.href}><Phone /> {SERVICE_CONTACT.phone}</a></Button><Link to="/privacy" className="text-primary underline">개인정보 처리 안내·동의 내용서</Link></section>
    <section className="legal-section"><h2><MessageCircle className="inline size-6" /> 카카오톡 채널</h2><p>공식 카카오톡 채널 연동을 준비하고 있습니다. 현재는 온라인 신청과 문자로 가장 빠르게 답변을 받으실 수 있습니다.</p></section>
    <section className="legal-section"><h2>자주 묻는 질문</h2><p>신청 전에 궁금한 점을 먼저 확인해 보세요.</p><Button variant="outline" size="lg" asChild><Link to="/faq">자주 묻는 질문 보기 <ArrowRight /></Link></Button></section>
  </div></section></SiteShell>;
}