import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, ArrowRight, Phone, Mail } from "lucide-react";
import { ContactInquiryForm } from "@/components/contact-inquiry";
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
    <section className="legal-section"><h2>신청과 문의는 이렇게 나뉩니다</h2><p>정식 상담은 [무료 1:1 상담 신청]으로 접수해 주세요. 신청 전 궁금한 점, 일정 변경, 기타 문의는 아래 온라인 문의나 문자·전화로 남겨 주시면 됩니다.</p><Button size="lg" asChild><Link to="/consulting-apply">무료 1:1 상담 신청 바로가기 <ArrowRight /></Link></Button></section>
    <section className="legal-section"><h2>운영 안내</h2><dl><div><dt>접수</dt><dd>온라인 문의·문자는 24시간 언제든 남기실 수 있습니다.</dd></div><div><dt>답변</dt><dd>평일 09:00~18:00에 접수 순서대로 연락드립니다. 주말·공휴일 접수는 다음 평일에 연락드립니다.</dd></div><div><dt>상담 지역</dt><dd>경기·수도권은 현장 방문 상담, 전국은 전화·온라인 비대면 상담이 가능합니다.</dd></div></dl></section>
    <section className="legal-section"><h2>온라인 문의 남기기</h2><p>이름, 연락처, 문의 내용만 남겨 주시면 접수 순서대로 1~2일 안에 연락드립니다.</p><ContactInquiryForm /></section>
    <section className="legal-section"><h2><Phone className="inline size-6" /> 문자·전화 문의</h2><p>상담 및 현장 분석 중에는 즉시 통화가 어려울 수 있습니다. 문자를 남겨 주시면 접수 순서대로 1~2일 안에 직접 연락드립니다.</p><p>상담 문의, 개인정보 열람·삭제 요청과 마케팅 수신 동의 철회도 이 번호로 받습니다.</p><div className="site-button-row"><Button size="lg" asChild><a href={`sms:01062213324?body=${encodeURIComponent("[더 위드 문의]\n이름:\n지역:\n문의 내용:")}`}><Mail /> 문자로 문의 남기기</a></Button><Button variant="outline" size="lg" asChild><a href={SERVICE_CONTACT.href}><Phone /> {SERVICE_CONTACT.phone}</a></Button></div><Link to="/privacy" className="text-primary underline">개인정보 처리 안내·동의 내용서</Link></section>
    <section className="legal-section"><h2><MessageCircle className="inline size-6" /> 카카오톡 채널</h2><p>공식 카카오톡 채널 연동을 준비하고 있습니다. 현재는 온라인 문의와 문자로 가장 빠르게 답변을 받으실 수 있습니다.</p></section>
    <section className="legal-section"><h2>자주 묻는 질문</h2><p>신청 전에 궁금한 점을 먼저 확인해 보세요.</p><Button variant="outline" size="lg" asChild><Link to="/faq">자주 묻는 질문 보기 <ArrowRight /></Link></Button></section>
  </div></section></SiteShell>;
}