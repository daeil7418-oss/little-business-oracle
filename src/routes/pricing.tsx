import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site-shell";
import { ConsultationScope, ProposedPricing } from "@/components/homepage";
import { serviceProductsQuery } from "@/lib/service-products-query";
export const Route = createFileRoute("/pricing")({
  loader: ({ context }) => context.queryClient.ensureQueryData(serviceProductsQuery),
  head: () => ({ meta: [
    { title: "서비스 가격 및 이용 안내 | 더 위드" }, { name: "description", content: "무료 사전 상담과 유료 분석의 차이, 서비스 가격 및 결과물을 확인하세요." },
    { property: "og:title", content: "서비스 가격 및 이용 안내 | 더 위드" }, { property: "og:description", content: "유료 서비스는 범위와 비용 안내, 고객 동의 후 진행합니다." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <SiteShell><section className="home-section"><div className="home-container"><h1 className="site-page-title">서비스 가격 및 이용 안내</h1><ConsultationScope /><ProposedPricing /><div className="site-button-row"><Button variant="outline" size="lg" asChild><Link to="/services">핵심 서비스 둘러보기</Link></Button></div></div></section></SiteShell>,
});