import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/sales")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 매출·상품 분석" },
      { name: "description", content: "기간별 매출과 상품 판매량을 확인하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 매출·상품 분석" },
      { property: "og:description", content: "기간별 매출과 상품 판매량을 확인하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="sales" />,
});
