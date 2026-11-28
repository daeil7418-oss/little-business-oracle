import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/admin/consulting")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 컨설팅 준비" },
      { name: "description", content: "컨설팅 준비 화면은 준비 중입니다." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 컨설팅 준비" },
      { property: "og:description", content: "컨설팅 준비 화면은 준비 중입니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="consulting" />,
});
