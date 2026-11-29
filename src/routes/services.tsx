import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ProductGrid } from "@/components/homepage";
import { ComparisonSection } from "@/components/homepage-additions";
import { PageContextImage } from "@/components/page-context-image";
import serviceImage from "@/assets/tailored-business-consultation.png.asset.json";
import { Button } from "@/components/ui/button";
import { serviceProductsQuery } from "@/lib/service-products-query";

const ops = [
  { title: "경기·수도권 고객", text: "직접 만나 상담하고, 점포와 상권을 현장에서 함께 살펴봅니다." },
  { title: "전국 고객", text: "전화나 온라인 화상으로 상담하고, 분석 결과를 보고서로 전해 드립니다." },
  { title: "상담 후 결과 전달", text: "확인된 숫자와 바로 할 수 있는 실행 과제를 정리한 리포트로 전해 드립니다." },
];

export const Route = createFileRoute("/services")({
  loader: ({ context }) => context.queryClient.ensureQueryData(serviceProductsQuery),
  errorComponent: () => <p role="alert">서비스 안내를 불러오지 못했습니다. 잠시 후 다시 방문해 주세요.</p>,
  notFoundComponent: () => <p>페이지를 찾을 수 없습니다.</p>,
  head: () => ({ meta: [
    { title: "서비스 소개 | 더 위드 사장님나침반" },
    { name: "description", content: "창업 아이템·상권·자금 분석부터 실행 계획과 개업 후 경영 관리까지, 더 위드의 서비스를 소개합니다." },
    { property: "og:title", content: "서비스 소개 | 더 위드 사장님나침반" },
    { property: "og:description", content: "창업의 시작부터 경영의 성장까지, 더 위드가 함께합니다." },
    { property: "og:image", content: serviceImage.url }, { name: "twitter:image", content: serviceImage.url },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Services,
});

function Services() {
  const products = useSuspenseQuery(serviceProductsQuery);
  return <SiteShell>
    <section className="home-section"><div className="home-container">
      <p className="home-eyebrow">서비스 소개</p>
      <h1 className="site-page-title">창업의 시작부터 경영의 성장까지,<br />더 위드가 함께합니다.</h1>
      <p className="site-lead">일반적인 창업 정보가 아니라, 사장님의 창업 목적·자금·아이템·지역을 먼저 파악해 맞춤 분석과 구체적인 실행 계획을 드립니다.</p>
      <PageContextImage src={serviceImage.url} alt="사업 상황에 맞춰 자료와 계획을 함께 검토하는 상담 안내 이미지" />
    </div></section>
    <section className="home-section site-alt"><div className="home-container">
      <div className="home-section-heading"><div><p className="home-eyebrow">핵심 서비스</p><h2>어떤 것을 도와드리나요?</h2></div></div>
      <div className="core-services">
        <article><h3>창업 전 사전 점검</h3><p>예비창업자 · 재창업 준비자</p><ul><li>권리금·보증금·인테리어 등 초기 비용 검토</li><li>손익분기점과 최소 운영자금 계산</li><li>상권·경쟁 매장과 인허가 확인</li></ul></article>
        <article><h3>매장 수익 개선 분석</h3><p>기존 자영업자</p><ul><li>매출 대비 원가·수익률 점검</li><li>재고·발주와 고정비 절감 확인</li><li>잘 팔리는 상품과 손실 상품 구분</li></ul></article>
        <article><h3>1:1 맞춤 실행 리포트</h3><p>상담 후 결과 정리</p><ul><li>숫자로 정리한 진단 보고서 전달</li><li>바로 할 수 있는 실행 과제 안내</li><li>무료 진단 → 자료 분석 → 맞춤 리포트 3단계</li></ul></article>
      </div>
    </div></section>
    <section className="home-section"><div className="home-container">
      <div className="home-section-heading"><div><p className="home-eyebrow">상담 방식</p><h2>어떻게 만나 뵙나요?</h2></div></div>
      <div className="home-service-grid">{ops.map((o) => <article key={o.title} className="home-service-card"><h3>{o.title}</h3><p>{o.text}</p></article>)}</div>
    </div></section>
    <section className="home-section site-alt"><div className="home-container">
      <div className="home-section-heading"><div><p className="home-eyebrow">서비스 상품</p><h2>단계별 서비스 상품</h2></div></div>
      <ProductGrid products={products.data.products} error={products.data.error} onRetry={() => void products.refetch()} />
      <div className="site-button-row"><Button variant="consultation" size="lg" asChild><Link to="/diagnosis">무료 창업 기초 진단 시작하기 <ArrowRight /></Link></Button><Button variant="outline" size="lg" asChild><Link to="/pricing">서비스 비용 확인하기</Link></Button><Button variant="outline" size="lg" asChild><Link to="/analysis-example">분석 결과 예시 보기</Link></Button></div>
    </div></section>
    <ComparisonSection />
  </SiteShell>;
}
