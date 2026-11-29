import { createFileRoute } from "@tanstack/react-router";
import { requireOperator } from "@/lib/operator-guard";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/support")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 맞춤 지원사업" },
      {
        name: "description",
        content: "내 업종, 지역, 업력과 관심 분야에 맞는 K-Startup 창업지원 공고를 확인하세요.",
      },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 맞춤 지원사업" },
      {
        property: "og:description",
        content: "현재 접수 중인 창업지원 공고를 내 조건에 맞는 순서로 추천합니다.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="support" />,
});
