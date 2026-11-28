import { createFileRoute } from "@tanstack/react-router";
import { requireOperator } from "@/lib/operator-guard";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/admin/applications_/$id")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 업체 상세" },
      { name: "description", content: "신청 업체의 정보와 분야별 분석을 확인합니다." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 업체 상세" },
      { property: "og:description", content: "신청 업체의 정보와 분야별 분석을 확인합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Detail() {
    const { id } = Route.useParams();
    return <BusinessApp view="clientDetail" applicationId={id} />;
  },
});
