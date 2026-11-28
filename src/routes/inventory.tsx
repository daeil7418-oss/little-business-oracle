import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/inventory")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 재고·발주 관리" },
      { name: "description", content: "재고 소진 예상일과 발주 추천을 검토하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 재고·발주 관리" },
      { property: "og:description", content: "재고 소진 예상일과 발주 추천을 검토하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="inventory" />,
});
