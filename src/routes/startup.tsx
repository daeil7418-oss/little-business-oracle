import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/startup")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 실제 창업 상담" },
      { name: "description", content: "실제 창업 질문에 대한 AI 답변과 준비 순서를 확인하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 실제 창업 상담" },
      {
        property: "og:description",
        content: "실제 창업 질문에 대한 AI 답변과 준비 순서를 확인하세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="startup" />,
});
