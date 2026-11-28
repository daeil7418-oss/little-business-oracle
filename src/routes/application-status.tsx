import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/application-status")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 신청 결과 확인" },
      {
        name: "description",
        content:
          "신청번호와 연락처 뒤 4자리로 컨설팅 진행 상태를 확인하고 요청받은 자료를 올리세요.",
      },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 신청 결과 확인" },
      {
        property: "og:description",
        content: "컨설팅 신청 상태를 안전하게 확인하고 자료를 올리세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <BusinessApp view="applicationStatus" />,
});
