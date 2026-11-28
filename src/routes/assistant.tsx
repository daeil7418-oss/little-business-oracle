import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | AI 경영비서" },
      { name: "description", content: "사업 데이터를 바탕으로 운영 고민을 상담하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | AI 경영비서" },
      { property: "og:description", content: "사업 데이터를 바탕으로 운영 고민을 상담하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="assistant" />,
});
