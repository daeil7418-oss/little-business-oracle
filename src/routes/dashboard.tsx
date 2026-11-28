import { z } from "zod";
import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({ client: z.string().uuid().optional() }),
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 경영 대시보드" },
      { name: "description", content: "컨설팅 업체별 매출·이익률·재고 상태를 확인하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 경영 대시보드" },
      { property: "og:description", content: "컨설팅 업체별 매출·이익률·재고 상태를 확인하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardRoute,
});
function DashboardRoute() {
  const { client } = Route.useSearch();
  return <BusinessApp view="dashboard" {...(client ? { applicationId: client } : {})} />;
}
