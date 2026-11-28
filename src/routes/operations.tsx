import { requireOperator } from "@/lib/operator-guard";
import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
export const Route = createFileRoute("/operations")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 고객·운영 관리" },
      { name: "description", content: "고객 문의와 일상 운영 업무를 관리하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 고객·운영 관리" },
      { property: "og:description", content: "고객 문의와 일상 운영 업무를 관리하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="operations" />,
});
