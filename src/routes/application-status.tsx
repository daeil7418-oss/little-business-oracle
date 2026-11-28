import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { ApplicationStatusLookup } from "@/components/application-status";

export const Route = createFileRoute("/application-status")({
  head: () => ({
    meta: [
      { title: "더 위드 상담 신청 결과 확인" },
      {
        name: "description",
        content:
          "신청번호와 연락처 뒤 4자리로 컨설팅 진행 상태를 확인하고 요청받은 자료를 올리세요.",
      },
      { property: "og:title", content: "더 위드 상담 신청 결과 확인" },
      {
        property: "og:description",
        content: "컨설팅 신청 상태를 안전하게 확인하고 자료를 올리세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <SiteShell><section className="home-section"><div className="home-container"><h1 className="site-page-title">더 위드 상담 신청 결과 확인</h1><ApplicationStatusLookup /></div></section></SiteShell>,
});
