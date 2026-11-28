import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { SERVICE_CONTACT } from "@/lib/consultation-scope";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [
    { title: "서비스 이용 안내 및 약관 확인 사항 | 더 위드" },
    { name: "description", content: "더 위드 상담 서비스의 제공 원칙과 확정이 필요한 취소·환불 정책을 안내합니다." },
    { property: "og:title", content: "서비스 이용 안내 및 약관 확인 사항 | 더 위드" },
    { property: "og:description", content: "유료 서비스는 범위와 비용 안내, 동의 후 진행하며 수익을 보장하지 않습니다." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <SiteShell><section className="home-section"><div className="home-container site-narrow space-y-6"><h1 className="site-page-title">서비스 이용 안내</h1><p className="site-sample-badge">최종 이용약관은 운영자 확인 후 확정해야 합니다. 아래 내용은 현재 서비스 제공 원칙과 확인이 필요한 사항입니다.</p><h2>제공 원칙</h2><p>무료 기초 진단은 입력한 상황을 정리하는 참고 자료입니다. 사전 상담은 상황 확인과 방향 안내이며, 상세 분석·보고서·실행 지원은 유료 범위와 견적을 먼저 안내하고 고객 동의 후 진행합니다.</p><h2>가격과 결과</h2><p>초기 운영 제안 가격은 확정된 판매가나 결제 금액이 아닙니다. 방문·자료 수집·분석 난이도와 보고서 범위에 따라 견적이 달라집니다. 분석에는 자료와 가정의 한계가 있으며 창업 성공, 매출과 수익을 보장하지 않습니다. 현재 사이트에서 결제는 받지 않습니다.</p><h2>취소·환불 및 분쟁 처리</h2><p>상담 취소 시점, 이미 수행한 분석의 비용, 환불 조건과 처리 기한은 운영자가 확정해야 합니다. 미확정 조건을 임의로 약속하지 않습니다. 유료 계약 전에 이 조건을 서면으로 안내하고 확인받아야 합니다. 문의는 {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="underline">{SERVICE_CONTACT.phone}</a>로 연락해 주세요.</p><h2>운영자 확인 필요</h2><p>사업자 표시 정보, 약관 시행일, 책임 범위, 취소·환불 기준과 부가세 포함 여부를 확정한 후 최종 약관을 게시해야 합니다.</p></div></section></SiteShell>,
});