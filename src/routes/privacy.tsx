import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { CONSULTATION_RETENTION_YEARS_AFTER_END, SERVICE_CONTACT } from "@/lib/consultation-scope";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "개인정보 처리 안내 | 더 위드 사장님나침반" },
    { name: "description", content: "상담 정보 수집 목적, 항목, 접근 제한과 운영자 확인이 필요한 개인정보 정책을 안내합니다." },
    { property: "og:title", content: "개인정보 처리 안내 | 더 위드 사장님나침반" },
    { property: "og:description", content: "상담 정보의 사용과 보호, 아직 확정되지 않은 운영 정책을 확인하세요." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Privacy,
});

function Privacy() {
  return <SiteShell><section className="home-section"><div className="home-container site-narrow space-y-6">
    <h1 className="site-page-title">개인정보 처리 안내</h1>
    <p className="site-sample-badge">초기 운영 단계의 안내입니다. 보유 기간은 상담 종료 후 1년이며 문의 창구는 대표자·관리자입니다. 파기 절차와 법정 보존 대상 등은 추가 확인이 필요합니다.</p>
    <h2>수집 목적과 항목</h2><p>상담 신청 접수, 본인 신청 조회, 일정 조율과 요청한 분석에 사용합니다. 이름, 연락처, 고객 유형, 관심 분야, 진단 답변, 상담 요청 내용을 수집하며, 선택 입력한 이메일·희망 일정·업로드 자료도 함께 저장합니다. 회원은 계정 정보와 본인의 체크리스트를 저장합니다.</p>
    <h2>보유 기간과 파기</h2><p>상담 정보는 상담 종료 후 {CONSULTATION_RETENTION_YEARS_AFTER_END}년 동안 보관합니다. 법령상 별도 보존이 필요한 자료와 기간은 운영자가 확인 후 안내해야 합니다. 전자 기록·업로드 자료의 삭제 방법, 백업 삭제 시점과 종이 자료 파쇄 절차는 추가 확정이 필요합니다. 현재 자동 파기 기능을 제공한다고 표시하지 않습니다.</p>
    <h2>정보 보호와 신청 확인</h2><p>상담 신청 원문과 업로드 자료는 운영자만 열람합니다. 고객의 신청 결과 조회는 신청번호와 연락처 뒤 4자리가 모두 일치할 때 진행 상태만 제공합니다. 회원 체크리스트는 본인 계정별로 저장됩니다.</p>
    <h2>동의 거부와 권리</h2><p>동의를 거부할 수 있으며, 필수 정보에 동의하지 않으면 상담 신청이 제한됩니다. 개인정보 열람·정정·삭제·처리 정지 요청과 상담 문의는 {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="text-primary underline">{SERVICE_CONTACT.phone}</a>로 연락해 주세요. 마케팅 수신 동의는 받고 있지 않으며 상담 정보는 마케팅용으로 사용하지 않습니다.</p>
    <h2>운영자 확인 필요</h2><ul className="list-disc pl-6"><li>개인정보 처리 책임자의 공식 표시 이름</li><li>법정 보존 대상과 기간</li><li>자료 파기·백업 삭제 및 권리 요청 처리 절차</li><li>위탁·국외 이전 여부와 대상, 실제 서비스 제공자 안내</li></ul>
  </div></section></SiteShell>;
}