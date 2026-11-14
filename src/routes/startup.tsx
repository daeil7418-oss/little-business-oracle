import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/startup")({
  head: () => ({
    meta: [
      { title: "사장님 AI | 창업 준비" },
      { name: "description", content: "예비 창업자를 위한 AI 사업 준비 상담." },
      { property: "og:title", content: "사장님 AI | 창업 준비" },
      { property: "og:description", content: "예비 창업자를 위한 AI 사업 준비 상담." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="startup" />,
});
