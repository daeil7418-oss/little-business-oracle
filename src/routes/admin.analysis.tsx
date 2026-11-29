import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
import { requireOperator } from "@/lib/operator-guard";
export const Route = createFileRoute("/admin/analysis")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 업체 AI 분석" },
      {
        name: "description",
        content: "선택 업체의 계산 요약과 고민을 바탕으로 분석 의견을 검토합니다.",
      },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 업체 AI 분석" },
      { property: "og:description", content: "컨설턴트 전용 업체 분석 초안과 질의응답." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="clientAI" />,
});
