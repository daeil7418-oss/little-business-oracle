import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { ConsultationScope, ProposedPricing } from "@/components/homepage";
import { serviceProductsQuery } from "@/lib/service-products-query";
export const Route = createFileRoute("/pricing")({
  loader: ({ context }) => context.queryClient.ensureQueryData(serviceProductsQuery),
  head: () => ({ meta: [
    { title: "서비스 가격 및 이용 안내 | 더 위드" }, { name: "description", content: "무료 사전 상담과 유료 분석의 차이, 서비스 가격 및 결과물을 확인하세요." },
    { property: "og:title", content: "서비스 가격 및 이용 안내 | 더 위드" }, { property: "og:description", content: "유료 서비스는 범위와 비용 안내, 고객 동의 후 진행합니다." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <SiteShell><section className="home-section"><div className="home-container"><h1 className="site-page-title">서비스 가격 및 이용 안내</h1><h2 className="site-page-title" style={{fontSize:24}}>더 위드 핵심 서비스</h2><div className="core-services">
<article><h3>창업 전 사전 점검</h3><p>예비창업자 · 재창업 준비자</p><ul><li>권리금·보증금·인테리어 등 초기 비용 검토</li><li>손익분기점과 최소 운영자금 계산</li><li>상권·경쟁 매장과 인허가 확인</li></ul></article>
<article><h3>매장 수익 개선 분석</h3><p>기존 자영업자</p><ul><li>매출 대비 원가·수익률 점검</li><li>재고·발주와 고정비 절감 확인</li><li>잘 팔리는 상품과 손실 상품 구분</li></ul></article>
<article><h3>1:1 맞춤 실행 리포트</h3><p>상담 후 결과 정리</p><ul><li>숫자로 정리한 진단 보고서 전달</li><li>바로 할 수 있는 실행 과제 안내</li><li>무료 진단 → 자료 분석 → 맞춤 리포트 3단계</li></ul></article>
</div><ConsultationScope /><ProposedPricing /></div></section></SiteShell>,
});