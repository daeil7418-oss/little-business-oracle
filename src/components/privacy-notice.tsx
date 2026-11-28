import { Link } from "@tanstack/react-router";
import { CONSULTATION_RETENTION_YEARS_AFTER_END, SERVICE_CONTACT } from "@/lib/consultation-scope";
import { MARKETING_CONSENT_ITEMS, PRIVACY_CONSENT_ITEMS } from "@/lib/customer-consent";

export function PrivacyNotice() {
  return <div className="consent-notice">
    <details open><summary>개인정보 수집·이용 동의 내용 (필수)</summary><ConsentTerms items={PRIVACY_CONSENT_ITEMS} /></details>
    <details><summary>카카오톡 마케팅 정보 동의 내용 (선택)</summary><ConsentTerms items={MARKETING_CONSENT_ITEMS} /><p className="mt-3 text-muted-foreground">카카오톡 채널은 개설 준비 중입니다. 현재 자동 발송은 하지 않으며, 채널 개설 후 연결 방법을 안내합니다. 채널 추가만으로 이 신청서의 마케팅 동의를 대신하지 않습니다.</p></details>
    <p>상담 정보는 상담 종료 후 {CONSULTATION_RETENTION_YEARS_AFTER_END}년 동안 보관합니다. 문의·동의 철회·개인정보 삭제 요청: {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="text-primary underline">{SERVICE_CONTACT.phone}</a>.</p>
    <Link to="/privacy" className="text-primary underline">개인정보 처리 안내·동의 내용서 전문</Link>
  </div>;
}

export function ConsentTerms({ items }: { items: readonly { label: string; text: string }[] }) {
  return <dl>{items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}</dl>;
}

export function MarketingConsent({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return <label className="consent-choice"><input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} /><span>마케팅 목적의 개인정보 이용 및 카카오톡 광고성 정보 수신에 동의합니다 (선택)</span></label>;
}