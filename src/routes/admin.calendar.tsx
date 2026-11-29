import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
import { requireOperator } from "@/lib/operator-guard";
export const Route = createFileRoute("/admin/calendar")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 상담 캘린더" },
      { name: "description", content: "추가 자료 마감과 피드백·상담 약속을 관리하고 5·3·1일 전 알림을 확인합니다." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 상담 캘린더" },
      { property: "og:description", content: "업체별 약속 일정과 완료 여부 확인." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="calendar" />,
});
