import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/profit")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 수익성 분석" },
      { name: "description", content: "상품 매출원가와 매출총이익을 비교하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 수익성 분석" },
      { property: "og:description", content: "상품 매출원가와 매출총이익을 비교하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="profit" />,
});
