import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/consulting-apply")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 컨설팅 신청" },
      { name: "description", content: "고민되는 경영 분야를 골라 컨설팅을 신청하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 컨설팅 신청" },
      { property: "og:description", content: "고민되는 경영 분야를 골라 컨설팅을 신청하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="consultingApply" />,
});
