import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { SITE_FAQS } from "@/lib/site-guidance";
export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [
    { title: "자주 묻는 질문 | 더 위드 사장님나침반" }, { name: "description", content: "무료 진단, 상담 대상, 상담 지역과 분석 결과에 대한 자주 묻는 질문입니다." },
    { property: "og:title", content: "자주 묻는 질문 | 더 위드 사장님나침반" }, { property: "og:description", content: "창업 전에도 운영 중에도, 상담 전에 궁금한 점을 확인하세요." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <SiteShell><section className="home-section"><div className="home-container site-narrow"><h1 className="site-page-title">자주 묻는 질문</h1><div className="site-faq">{SITE_FAQS.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div></section></SiteShell>,
});