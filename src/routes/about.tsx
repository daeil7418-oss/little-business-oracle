import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { PageContextImage } from "@/components/page-context-image";
import { Button } from "@/components/ui/button";
import image from "@/assets/tailored-business-consultation.png.asset.json";
export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "더 위드 소개 | 사장님나침반의 운영 원칙" }, { name: "description", content: "객관적인 자료와 현실적인 숫자로 사업의 방향을 함께 살펴보는 더 위드의 목적과 운영 원칙입니다." },
    { property: "og:title", content: "더 위드 소개 | 사장님나침반의 운영 원칙" }, { property: "og:description", content: "사업을 시작하는 순간부터, 운영을 고민하는 순간까지 함께합니다." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { property: "og:image", content: image.url }, { name: "twitter:image", content: image.url },
  ] }),
  component: () => <SiteShell><section className="home-section"><div className="home-container site-narrow space-y-6"><h1 className="site-page-title">더 위드 | 사장님나침반</h1><h2>사업을 시작하는 순간부터,<br />운영을 고민하는 순간까지.</h2><PageContextImage src={image.url} alt="사업 자료와 계획을 함께 검토하는 안내 이미지" /><p>예비창업자와 기존 소상공인이 중요한 결정을 할 때 객관적인 자료와 현실적인 숫자를 바탕으로 판단하도록 돕는 창업·경영 분석 및 상담 서비스입니다.</p><h2>함께 분석하는 방식</h2><p>먼저 고객의 상황과 고민을 듣고, 제공된 매출·원가·비용 자료를 확인합니다. 확인되지 않은 숫자는 추측하지 않고, 가정과 실제 자료를 구분해 위험 요소와 실행 방향을 함께 정리합니다.</p><h2>서비스 제공 원칙</h2><p>고객이 제공한 자료와 확인된 숫자만 근거로 삼고, 결정은 사장님이 직접 내리실 수 있도록 선택지와 위험 요소를 함께 보여 드립니다. 성공이나 수익을 약속하지 않습니다.</p><p className="site-sample-badge">더 위드는 과장된 수치나 근거 없는 성공을 약속하지 않고, 대표님의 실제 사업 지표와 객관적인 숫자를 바탕으로 정직한 방향을 제시합니다.</p><Button variant="consultation" size="lg" asChild><Link to="/diagnosis">무료 기초 진단 시작하기</Link></Button></div></section></SiteShell>,
});