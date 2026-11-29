/** Browser-safe rules for consulting and lecture applications. */
import { z } from "zod";
import { marketingConsentSchema } from "@/lib/customer-consent";
import { CUSTOMER_TYPES, customerTypeLabel } from "@/lib/customer-types";

/** 1단계에서 고르는 6개 고민 분야 — 한 줄 요약과 함께 봐드리는 상세 내용을 담습니다. */
export const CONSULTING_AREAS = [
  {
    id: "sales",
    label: "매출·상품 분석",
    desc: "잘 팔리는 것과 손해 보는 품목을 가려내고, 주력 메뉴·상품 구성과 가격을 잡도록 도와드려요.",
    details: [
      "잘 나가는 상품과 손해 보는 상품의 판매 흐름 비교",
      "객단가·구성·가격대가 현재 매장과 고객층에 맞는지 점검",
      "예비창업자용 주력 아이템·메뉴 가지 수 축소 및 방향 잡기",
    ],
  },
  {
    id: "inventory",
    label: "재고·발주 관리",
    desc: "재료나 물건이 남아서 버리거나 모자라지 않도록, 주문 기준과 폐기 줄이는 요령을 정리해 드려요.",
    details: [
      "남아서 버리는 재고(로스)와 모자라서 놓치는 판매 기회 점검",
      "주문 주기와 적정 발주량을 잡는 기준 정리",
      "바쁜 날·한가한 날 차이를 반영한 실전 발주 순서 안내",
    ],
  },
  {
    id: "profit",
    label: "수익성 분석",
    desc: "매출만 보는 것이 아니라 임대료·인건비·재료비를 뺀 ‘실제로 내 손에 남는 돈’과 손익분기점을 쉽게 따져봐요.",
    details: [
      "매출 숫자가 아닌 임대료·인건비·재료비·고정비를 뺀 실제 순수익 구조 파악",
      "손익분기점(최소한 얼마를 팔아야 본전인지) 계산 기준 안내",
      "비용 구조에서 먼저 손봐야 할 지출 항목 우선순위 정리",
    ],
  },
  {
    id: "operations",
    label: "고객·운영 관리",
    desc: "한 번 온 손님이 단골이 되는 응대·매장 관리법과, 혼자서도 무리 없이 돌아가는 운영 순서를 잡아드려요.",
    details: [
      "첫 방문 고객을 단골로 연결하는 응대·매장 청결·만족 포인트 점검",
      "혼자 또는 적은 인원으로도 무리 없는 오픈·영업·마감 루틴 정리",
      "불필요한 동선과 운영 피로도를 줄이는 현실적 개선안",
    ],
  },
  {
    id: "startup-cost",
    label: "초기 비용·창업/인수 점검",
    desc: "권리금·보증금·초기 투자비가 적정한지 살펴보고, 내 예산에 맞게 시작하거나 인수할 수 있는지 점검해 드려요.",
    details: [
      "권리금·보증금·인테리어·설비 등 초기 비용 적정성 검토",
      "오픈/인수 후 초반 버틸 수 있는 예비자금·예산 여유 점검",
      "기존 가게 인수 시 확인해야 할 숨은 비용과 리스크 체크",
    ],
  },
  {
    id: "bookkeeping",
    label: "장부·숫자 파악 기초",
    desc: "복잡한 프로그램이나 어려운 용어 없이, 내 가게의 수입과 지출 흐름을 쉽게 읽고 관리하는 기초를 잡아드려요.",
    details: [
      "어려운 회계 용어나 복잡한 프로그램 없이 시작하는 숫자 정리법",
      "매출 정산과 지출 내역을 놓치지 않고 묶어보는 기본 틀 잡기",
      "내 가게 상태가 좋아지고 있는지 나빠지고 있는지 스스로 확인하는 기준",
    ],
  },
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

export const FILE_EXTS = [
  "xlsx",
  "xls",
  "csv",
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "heic",
  "heif",
  "webp",
  "gif",
] as const;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_FILES = 10;
export const NO_FILE_NOTE = "자료가 없어도 신청할 수 있어요. 상담 때 함께 정리해 드려요";
export const SALES_DATA_NOTE = "올려 주신 매출 자료는 컨설팅 분석에만 사용합니다";
export function fileExt(name: string): string {
  return name.includes(".") ? name.split(".").pop()?.toLowerCase() ?? "" : "";
}
/** Returns a plain-language reason when a file cannot be attached, otherwise null. */
export function fileProblem(name: string, size: number, alreadyCount: number): string | null {
  if (alreadyCount >= MAX_FILES) return `파일은 ${MAX_FILES}개까지 올릴 수 있어요.`;
  if (!(FILE_EXTS as readonly string[]).includes(fileExt(name)))
    return `${name}: 엑셀, PDF, 사진 파일만 올릴 수 있어요.`;
  if (size > MAX_FILE_BYTES) return `${name}: 20MB보다 큰 파일은 올릴 수 없어요.`;
  if (size <= 0) return `${name}: 빈 파일이에요.`;
  return null;
}
export const fileMetaSchema = z.object({
  name: z.string().trim().min(1).max(200),
  size: z.number().int().positive().max(MAX_FILE_BYTES),
});
export const attachmentSchema = z.object({
  uploadId: z.string().uuid(),
  files: z
    .array(
      z.object({
        name: z.string().max(200),
        path: z.string().max(400),
        size: z.number().int().positive().max(MAX_FILE_BYTES),
      }),
    )
    .max(MAX_FILES),
});

export const APPLICANT_TYPES = CUSTOMER_TYPES;
export const SLOTS = ["오전", "오후", "저녁"] as const;
export const PHONE_NUMBER = "010-6221-3324";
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
  applicantType: z.preprocess((value) => typeof value === "string" ? customerTypeLabel(value) : value, z.enum(APPLICANT_TYPES)),
  name: z.string().trim().min(1).max(50),
  phone: z.string().trim().regex(phoneRe),
  consent: z.literal(true),
  marketingConsent: marketingConsentSchema,
};
export const applicationSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("consulting"),
    ...base,
    areas: z.array(z.enum(AREA_LABELS)).max(6),
    industry: z.string().trim().max(50),
    concern: z.string().trim().max(2000),
    purpose: z.enum(["신규창업", "가게인수", "경영개선"]).optional(),
    preferredSchedule: z.string().trim().max(100).optional(),
    consultMethod: z.string().trim().max(50).optional(),
    businessName: z.string().trim().max(60).optional(),
  }),
  z.object({
    kind: z.literal("lecture"),
    ...base,
    lectureTitle: z.string().trim().min(1).max(100),
  }),
]).superRefine((value, ctx) => {
  if (value.kind === "consulting" && !value.areas.length && !value.purpose)
    ctx.addIssue({ code: "custom", path: ["areas"], message: "분석 분야를 1개 이상 골라 주세요." });
});
export type ApplicationInput = z.infer<typeof applicationSchema>;
