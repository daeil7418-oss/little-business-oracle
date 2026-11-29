import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/admin/consulting")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 컨설팅 운영 현황" },
      { name: "description", content: "운영자 전용 업체별 컨설팅 진행 상태와 약속 일정 요약입니다." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 컨설팅 운영 현황" },
      { property: "og:description", content: "컨설팅 신청 상태별 집계와 업체별 약속을 확인하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="consulting" />,
});
