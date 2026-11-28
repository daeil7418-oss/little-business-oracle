import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/admin/applications")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 신청 관리" },
      { name: "description", content: "들어온 컨설팅·강의 신청을 확인합니다." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 신청 관리" },
      { property: "og:description", content: "들어온 컨설팅·강의 신청을 확인합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="applications" />,
});
