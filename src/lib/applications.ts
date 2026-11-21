/** Browser-safe rules for consulting and lecture applications. */
import { z } from "zod";

export const CONSULTING_AREAS = [
  { id: "sales", label: "매출·상품 분석", desc: "어떤 상품이 잘 팔리고 안 팔리는지" },
  { id: "inventory", label: "재고·발주 관리", desc: "언제, 얼마나 주문해야 하는지" },
  { id: "profit", label: "수익성 분석", desc: "실제로 얼마가 남는지" },
  { id: "operations", label: "고객·운영 관리", desc: "단골을 늘리고 가게를 잘 운영하는 방법" },
] as const;
export const AREA_LABELS = CONSULTING_AREAS.map((a) => a.label) as [string, ...string[]];

/** 예시 강의 — 여기만 바꾸면 강의 신청 화면이 바뀝니다. */
export const LECTURES = [
  {
    title: "처음 시작하는 스마트폰 가게 홍보",
    desc: "스마트폰으로 가게 사진을 찍고 지도·SNS에 올리는 방법을 천천히 배웁니다.",
    when: "매월 둘째 주 화요일 오후 2시 · 2시간",
  },
  {
    title: "장부 정리와 매출 엑셀 쉽게 쓰기",
    desc: "하루 매출을 엑셀에 적고 한 달 흐름을 보는 방법을 함께 따라 합니다.",
    when: "매월 넷째 주 목요일 오전 10시 · 2시간",
  },
] as const;

export const APPLICANT_TYPES = ["예비창업자", "자영업자"] as const;
export const SLOTS = ["오전", "오후", "저녁"] as const;
export const PHONE_NUMBER = "010-0000-0000";
export const DONE_MESSAGE = "신청이 완료되었습니다. 2일 안에 연락드릴게요";

export function toggleArea(selected: string[], label: string): string[] {
  return selected.includes(label) ? selected.filter((s) => s !== label) : [...selected, label];
}
export function canProceedAreas(selected: string[]): boolean {
  return selected.length >= 1;
}
const phoneRe = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;
export function isValidPhone(p: string): boolean {
  return phoneRe.test(p.trim());
}

const base = {
  applicantType: z.enum(APPLICANT_TYPES),
  name: z.string().trim().min(1).max(50),
  phone: z.string().trim().regex(phoneRe),
  consent: z.literal(true),
};
export const applicationSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("consulting"),
    ...base,
    areas: z.array(z.enum(AREA_LABELS)).min(1).max(4),
    industry: z.string().trim().max(50),
    concern: z.string().trim().max(200),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    preferredSlot: z.enum(SLOTS),
  }),
  z.object({
    kind: z.literal("lecture"),
    ...base,
    lectureTitle: z.string().trim().min(1).max(100),
  }),
]);
export type ApplicationInput = z.infer<typeof applicationSchema>;
