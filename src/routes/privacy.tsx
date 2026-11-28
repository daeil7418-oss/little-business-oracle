import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { CONSULTATION_RETENTION_YEARS_AFTER_END, SERVICE_CONTACT } from "@/lib/consultation-scope";
import { ConsentTerms } from "@/components/privacy-notice";
import { PRIVACY_CONSENT_ITEMS, MARKETING_CONSENT_ITEMS, CONSENT_VERSION } from "@/lib/customer-consent";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "개인정보 처리 안내 | 더 위드 사장님나침반" },
    { name: "description", content: "필수 개인정보 수집·이용 동의와 선택 카카오톡 마케팅 수신 동의, 보유 기간과 철회 방법을 안내합니다." },
    { property: "og:title", content: "개인정보 처리 안내 | 더 위드 사장님나침반" },
    { property: "og:description", content: "개인정보 동의 내용과 선택적인 카카오톡 정보 수신, 고객 권리를 확인하세요." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Privacy,
});

function Privacy() {
  return <SiteShell><section className="home-section"><div className="home-container site-narrow space-y-6">
    <h1 className="site-page-title">개인정보 처리 안내</h1>
    <p>상담에 필요한 정보와 마케팅 안내에 쓰는 정보를 구분합니다. 선택 동의는 하지 않으셔도 상담을 신청할 수 있어요.</p>
    <p className="text-muted-foreground">동의 안내 버전: {CONSENT_VERSION}</p>
    <section className="legal-section"><h2>개인정보 수집·이용 동의 내용서 (필수)</h2><p>정보를 수집·이용하는 곳: 더 위드 | 사장님나침반</p><ConsentTerms items={PRIVACY_CONSENT_ITEMS} /><p>올려 주신 매출·사업 자료는 요청하신 컨설팅 분석에만 사용합니다. 회원은 계정 정보와 본인의 체크리스트를 저장합니다. 동의 여부와 접수 시각은 신청 정보에 함께 기록합니다.</p></section>
    <section className="legal-section"><h2>마케팅 개인정보 이용·정보 수신 동의 내용서 (선택)</h2><ConsentTerms items={MARKETING_CONSENT_ITEMS} /><p>필수 동의와 별도로 직접 선택하신 경우에만 동의로 기록합니다. 기존 고객을 자동으로 마케팅 동의자로 처리하지 않습니다. 상담 접수·일정·자료 전달 등 서비스에 필요한 안내는 광고성 정보 수신 동의와 구분합니다.</p><p>카카오톡 채널은 아직 개설되지 않았으며 현재 자동 발송은 하지 않습니다. 채널 개설 후 연결 방법을 안내하며, 필요한 채널 추가·수신 절차를 확인한 뒤 광고 표시와 수신 거부 방법을 포함해 안내합니다. 오후 9시부터 다음 날 오전 8시까지 광고성 정보는 보내지 않습니다.</p><Link to="/contact" className="text-primary underline">더 위드 · 사장님나침반 문의 창구</Link></section>
    <section className="legal-section"><h2>보유 기간과 파기</h2><p>상담 정보는 상담 종료 후 {CONSULTATION_RETENTION_YEARS_AFTER_END}년 동안 보관합니다. 법령상 별도 보존이 필요한 자료와 기간은 운영자가 확인 후 안내해야 합니다. 전자 기록·업로드 자료의 삭제 방법, 백업 삭제 시점과 종이 자료 파쇄 절차는 추가 확정이 필요합니다. 현재 자동 파기 기능을 제공한다고 표시하지 않습니다.</p></section>
    <section className="legal-section"><h2>정보 보호와 신청 확인</h2><p>상담 신청 원문, 동의 기록과 업로드 자료는 운영자만 열람합니다. 신청 결과 조회는 신청번호와 연락처 뒤 4자리가 모두 일치할 때 진행 상태만 제공합니다. 회원 체크리스트는 본인 계정별로 저장됩니다. 기관 체험에는 실제 고객 정보가 아닌 가상 자료만 표시합니다.</p></section>
    <section className="legal-section"><h2>동의 철회와 고객의 권리</h2><p>개인정보 열람·정정·삭제·처리 정지 요청, 마케팅 동의 철회와 상담 문의는 {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="text-primary underline">{SERVICE_CONTACT.phone}</a>로 연락해 주세요. 요청 시 본인 확인 후 처리하고 결과를 안내합니다.</p></section>
    <section className="legal-section"><h2>추가 확정이 필요한 운영 정책</h2><ul className="list-disc pl-6 space-y-3"><li>개인정보 처리 책임자의 공식 표시 이름</li><li>법정 보존 대상과 기간</li><li>자료 파기·백업 삭제 및 권리 요청 처리 절차</li><li>위탁·국외 이전 여부와 대상, 실제 서비스 제공자 안내</li></ul><p>이 안내만으로 모든 법적 요건 검토가 완료되었다고 보장하지 않습니다. 미확정 항목은 실제 운영 내용 확인 후 보완합니다.</p></section>
  </div></section></SiteShell>;
}