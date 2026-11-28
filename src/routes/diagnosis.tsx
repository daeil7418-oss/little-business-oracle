import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { DiagnosisFlow } from "@/components/diagnosis-flow";
import { PageContextImage } from "@/components/page-context-image";
import diagnosisImage from "@/assets/startup-planning.png.asset.json";

export const Route = createFileRoute("/diagnosis")({
  head: () => ({ meta: [
    { title: "창업 기초 진단 | 더 위드 사장님나침반" },
    { name: "description", content: "8단계 질문에 답하고 내 창업 상황을 정리한 뒤 전문가 상담을 신청하세요." },
    { property: "og:title", content: "창업 기초 진단 | 더 위드 사장님나침반" },
    { property: "og:description", content: "8단계 질문으로 내 창업 상황을 정리하세요." },
    { property: "og:image", content: diagnosisImage.url }, { name: "twitter:image", content: diagnosisImage.url },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <SiteShell><section className="home-section"><div className="home-container site-narrow">
    <p className="home-eyebrow">무료 창업 기초 진단</p><h1 className="site-page-title">천천히 답해 주세요. 5분이면 충분해요.</h1>
    <PageContextImage src={diagnosisImage.url} alt="창업 전 필요한 예산과 계획을 확인하는 진단 안내 이미지" />
    <DiagnosisFlow />
  </div></section></SiteShell>,
});
