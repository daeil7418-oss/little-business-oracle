import { z } from "zod";

export const CONSENT_VERSION = "2026-11-28";
export const marketingConsentSchema = z.boolean().default(false);
export const PRIVACY_CONSENT_ITEMS = [
  { label: "수집·이용 목적", text: "상담·강의 신청 접수, 신청 확인, 연락 및 일정 조율, 요청하신 진단·분석과 자료 전달" },
  { label: "수집 항목", text: "이름, 연락처, 고객 유형, 상담 목적, 선택한 전문 분석 분야와 신청 내용. 이메일·희망 일정·진단 답변·제출 자료는 입력하거나 제출한 경우에만 수집합니다." },
  { label: "보유·이용 기간", text: "상담 종료 후 1년. 법령에 따라 별도 보존해야 하는 경우 해당 법령과 기간을 안내합니다." },
  { label: "동의 거부 안내", text: "동의를 거부할 수 있습니다. 다만 이름과 연락처 등 신청 처리에 필요한 정보 수집에 동의하지 않으면 신청을 접수하기 어렵습니다." },
] as const;
export const MARKETING_CONSENT_ITEMS = [
  { label: "수집·이용 목적", text: "더 위드의 창업·경영 교육, 신규 서비스, 행사·혜택 등 광고성 정보 안내" },
  { label: "이용 항목·수신 방법", text: "이름과 연락처를 이용하며, 카카오톡으로 안내합니다. 진단 답변과 매출·사업 자료는 마케팅에 사용하지 않습니다." },
  { label: "보유·이용 기간", text: "동의 철회 또는 상담 종료 후 1년 중 먼저 도래하는 때까지" },
  { label: "선택 동의·철회", text: "동의하지 않아도 진단·상담·강의 신청과 서비스 이용에 불이익이 없습니다. 언제든 문의 창구를 통해 수신 동의를 철회할 수 있습니다." },
] as const;

/** The server owns the acceptance timestamp; old rows must never imply marketing consent. */
export function createConsentRecord(marketingConsent: boolean, acceptedAt: string) {
  return {
    version: CONSENT_VERSION,
    privacy: { accepted: true, acceptedAt },
    marketing: { accepted: marketingConsent, channel: "kakao", acceptedAt: marketingConsent ? acceptedAt : null },
  };
}