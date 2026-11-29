import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 사장님 AI 비서" },
      { name: "description", content: "예비창업자와 사장님의 창업·가게 운영 고민을 상담합니다." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 사장님 AI 비서" },
      { property: "og:description", content: "창업과 가게 운영 고민을 편하게 남겨 주세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="assistant" />,
});
