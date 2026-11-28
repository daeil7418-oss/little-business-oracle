import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/lectures-apply")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 강의 신청" },
      { name: "description", content: "사장님을 위한 쉬운 경영 강의를 신청하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 강의 신청" },
      { property: "og:description", content: "사장님을 위한 쉬운 경영 강의를 신청하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="lecturesApply" />,
});
