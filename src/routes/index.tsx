import { createFileRoute, redirect } from "@tanstack/react-router";
import { isSignedInOperator } from "@/lib/operator-guard";
import { homePath } from "@/lib/roles";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { operator } = await isSignedInOperator();
    throw redirect({ to: homePath(operator), replace: true });
  },
  head: () => ({
    meta: [
      { title: "사장님 AI | 오늘의 AI 비서 대화" },
      {
        name: "description",
        content: "오늘의 브리핑을 확인하고 매출·운영 고민을 AI와 상담하세요.",
      },
      { property: "og:title", content: "사장님 AI | 오늘의 AI 비서 대화" },
      { property: "og:description", content: "매일 저장되는 브리핑과 데이터 기반 경영 상담." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="assistant" />,
});
