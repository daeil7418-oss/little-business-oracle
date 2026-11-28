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
    <section className="legal-section"><h2>마케팅 개인정보 이용·정보 수신 동의 내용서 (선택)</h2><ConsentTerms items={MARKETING_CONSENT_ITEMS} /><p>직접 선택하신 경우에만 마케팅 수신 동의로 기록합니다. 동의하지 않으셔도 상담을 신청할 수 있습니다. 상담 접수·일정·자료 전달 등 신청하신 서비스에 필요한 안내는 마케팅 정보와 구분합니다.</p><p>카카오톡 안내는 채널 개설 후 이용하실 수 있습니다. 현재는 카카오톡으로 광고성 정보를 발송하지 않습니다. 광고성 정보를 안내할 때에는 광고 표시와 수신 거부 방법을 함께 제공하며, 오후 9시부터 다음 날 오전 8시까지는 발송하지 않습니다.</p><Link to="/contact" className="text-primary underline">문의·수신 동의 철회 방법 확인하기</Link></section>
    <section className="legal-section"><h2>보유 기간과 삭제 안내</h2><p>상담 신청 정보와 제출 자료의 보유 기간은 상담 종료 후 {CONSULTATION_RETENTION_YEARS_AFTER_END}년입니다. 보유 기간이 끝난 정보의 삭제 또는 기간 내 삭제를 원하시면 아래 관리자 문의 창구로 요청해 주세요.</p><p>삭제 요청은 관리자가 본인 확인과 보존 필요 여부를 검토한 뒤 처리 결과를 안내합니다. 법령에 따라 보존해야 하는 정보가 있어 삭제가 제한되는 경우에는 그 사유와 보존 기간을 안내합니다.</p></section>
    <section className="legal-section"><h2>정보 보호와 신청 확인</h2><p>상담 신청 원문, 동의 기록과 업로드 자료는 운영자만 열람합니다. 신청 결과 조회는 신청번호와 연락처 뒤 4자리가 모두 일치할 때 진행 상태만 제공합니다. 회원 체크리스트는 본인 계정별로 저장됩니다. 기관 체험에는 실제 고객 정보가 아닌 가상 자료만 표시합니다.</p></section>
    <section className="legal-section"><h2>동의 철회와 고객의 권리</h2><p>개인정보 열람·정정·삭제·처리 정지 요청, 마케팅 동의 철회와 상담 문의는 {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="text-primary underline">{SERVICE_CONTACT.phone}</a>로 연락해 주세요. 요청 시 본인 확인 후 처리하고 결과를 안내합니다.</p></section>
  </div></section></SiteShell>;
}