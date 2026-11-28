import { Link } from "@tanstack/react-router";
import { CONSULTATION_RETENTION_YEARS_AFTER_END, SERVICE_CONTACT } from "@/lib/consultation-scope";

export function PrivacyNotice() {
  return <div className="dx-help space-y-2">
    <p>상담 접수·연락·분석을 위해 이름, 연락처, 선택한 상담 정보와 제출 자료를 수집합니다. 이메일·일정·추가 자료는 입력한 경우에만 수집합니다. 마케팅에는 사용하지 않습니다.</p>
    <p>상담 정보는 상담 종료 후 {CONSULTATION_RETENTION_YEARS_AFTER_END}년 동안 보관합니다. 상담 문의·개인정보 삭제 요청: {SERVICE_CONTACT.label} <a href={SERVICE_CONTACT.href} className="text-primary underline">{SERVICE_CONTACT.phone}</a>. 자료 파기 절차는 운영자 확인 후 안내합니다.</p>
    <p>동의를 거부할 수 있으나, 연락에 필요한 정보 수집에 동의하지 않으면 상담 신청은 어렵습니다. <Link to="/privacy" className="text-primary underline">개인정보 처리 안내 전문</Link></p>
  </div>;
}