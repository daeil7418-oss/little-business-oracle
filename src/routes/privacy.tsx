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
    <section className="legal-section"><h2>서비스 이용 중 저장되는 정보</h2><p>회원가입·로그인에 필요한 이메일과 인증 정보, 신청 내용, 제출 자료 및 회원 체크리스트는 Lovable Cloud에서 처리·저장합니다. 로그인 유지에 필요한 인증 정보는 사용하시는 브라우저에도 저장됩니다. 로그아웃은 로그인 화면의 내 계정에서 할 수 있습니다.</p><p>비회원 체크리스트의 선택 내용은 해당 브라우저에 저장되어 다시 방문할 때 복원됩니다. 기관 게스트 체험에서 바꾼 가상 자료와 선택한 업체 정보는 브라우저의 임시 저장 공간을 이용합니다.</p><p>AI 상담을 이용하면 질문과 최근 대화, 필요한 사업 요약이 Lovable AI와 연결된 AI 제공자(OpenAI)에 전달되어 답변을 생성합니다. 저장되는 상담 기록과 브리핑은 Lovable Cloud에서 처리합니다. 질문에 고객 이름·전화번호 등 다른 사람의 개인정보를 입력하지 말아 주세요.</p><p>화면 글꼴을 불러오기 위해 Google Fonts에 접속하며, 이때 접속 IP 주소와 브라우저의 요청 정보가 Google에 전달될 수 있습니다. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google 개인정보처리방침</a>에서 관련 내용을 확인할 수 있습니다.</p></section>
    <section className="legal-section"><h2>방문 통계와 쿠키 안내</h2><p>공개된 사이트에서는 방문한 페이지, 유입 경로, 국가, 브라우저, 운영체제와 기기 유형, 페이지에 머문 시간, 페이지 로딩 속도, 오류 및 버튼·링크 클릭을 방문 통계로 기록합니다. Lovable의 방문 통계는 쿠키를 사용하지 않고 기기에 정보를 저장하지 않으며, IP 주소를 보관하거나 방문자를 식별하지 않습니다.</p><p>브라우저에서 추적 거부 신호(Global Privacy Control)를 보내는 경우를 제외하고 모든 방문자의 클릭을 기록합니다. 기본 방문 통계인 방문 페이지, 머문 시간, 페이지 속도와 오류는 모든 방문에 대해 집계하며, 쿠키를 사용하거나 방문자를 식별하지 않습니다. 상세 통계는 90일, 일별 요약은 1년 동안 보관됩니다.</p><p>Lovable이 저희를 대신하여 이 통계를 수집합니다. 데이터 처리 방법은 <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">Lovable 개인정보처리방침</a>에서 확인하실 수 있습니다.</p><p>사이트 제공 업체는 페이지가 동일한 버전으로 표시되도록 꼭 필요한 쿠키 하나를 설정합니다. 이 쿠키에는 고객 정보가 담기지 않으며 7일 이내에 만료됩니다. 방문 통계와 로그인·체크리스트 저장은 서로 다른 기능입니다.</p></section>
  </div></section></SiteShell>;
}