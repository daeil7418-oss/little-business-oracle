import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ProductGrid } from "@/components/homepage";
import { Button } from "@/components/ui/button";
import { listProducts } from "@/lib/diagnosis.functions";

const ops = [
  { title: "지역 고객", text: "직접 만나 상담하고, 점포와 상권을 현장에서 함께 살펴봅니다." },
  { title: "전국 고객", text: "전화나 온라인 화상으로 상담하고, 분석 결과를 보고서로 전해 드립니다." },
  { title: "비용 안내", text: "기본 상담료에 필요한 서비스만 더하는 방식입니다. 상담 후 맞춤 견적을 투명하게 알려드립니다." },
];

export const Route = createFileRoute("/services")({
  head: () => ({ meta: [
    { title: "서비스 소개 | 더 위드 사장님나침반" },
    { name: "description", content: "창업 아이템·상권·자금 분석부터 실행 계획과 개업 후 경영 관리까지, 더 위드의 서비스를 소개합니다." },
    { property: "og:title", content: "서비스 소개 | 더 위드 사장님나침반" },
    { property: "og:description", content: "창업의 시작부터 경영의 성장까지, 더 위드가 함께합니다." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Services,
});

function Services() {
  const products = useQuery({ queryKey: ["service-products"], queryFn: () => listProducts() });
  return <SiteShell>
    <section className="home-section"><div className="home-container">
      <p className="home-eyebrow">서비스 소개</p>
      <h1 className="site-page-title">창업의 시작부터 경영의 성장까지,<br />더 위드가 함께합니다.</h1>
      <p className="site-lead">일반적인 창업 정보가 아니라, 사장님의 창업 목적·자금·아이템·지역을 먼저 파악해 맞춤 분석과 구체적인 실행 계획을 드립니다.</p>
      <div className="home-service-grid">{ops.map((o) => <article key={o.title} className="home-service-card"><h3>{o.title}</h3><p>{o.text}</p></article>)}</div>
    </div></section>
    <section className="home-section site-alt"><div className="home-container">
      <div className="home-section-heading"><div><p className="home-eyebrow">서비스 상품</p><h2>상황에 맞게 고르세요.</h2></div></div>
      <ProductGrid products={products.data} loading={products.isLoading} />
      <div className="site-button-row"><Button variant="consultation" size="lg" asChild><Link to="/diagnosis">무료 창업 기초 진단 시작하기 <ArrowRight /></Link></Button><Button variant="outline" size="lg" asChild><Link to="/analysis-example">분석 결과 예시 보기</Link></Button></div>
    </div></section>
  </SiteShell>;
}
