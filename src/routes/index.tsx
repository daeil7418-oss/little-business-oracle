import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "사장님 AI | 소상공인 경영 대시보드" },
      {
        name: "description",
        content: "매출·재고·수익성과 운영 현황을 한눈에 확인하는 소상공인 AI 경영비서.",
      },
      { property: "og:title", content: "사장님 AI | 경영 대시보드" },
      {
        property: "og:description",
        content: "작은 사업의 든든한 파트너, 데이터로 준비하는 오늘의 경영.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp />,
});
