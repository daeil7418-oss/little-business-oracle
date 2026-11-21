import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "사장님 AI | 경영 대시보드" },
      { name: "description", content: "매출·원가·수익률과 재고 추이를 한눈에 확인하세요." },
      { property: "og:title", content: "사장님 AI | 경영 대시보드" },
      { property: "og:description", content: "매출·원가·수익률과 재고 추이를 한눈에 확인하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="dashboard" />,
});
