import { z } from "zod";
import { isValidPhone } from "@/lib/applications";
import { marketingConsentSchema } from "@/lib/customer-consent";

/** Browser-safe rules for the 8-step startup diagnosis and consultation request. */
import { CUSTOMER_TYPES } from "@/lib/customer-types";
export { CUSTOMER_TYPES } from "@/lib/customer-types";
export const BRANCH_QUESTIONS = {
  "기존 자영업자": [
    { key: "sales", label: "어떤 업종을 얼마 동안 운영하셨고, 한 달 평균 매출은 얼마인가요?" },
    { key: "costs", label: "재료비·상품 원가와 인건비는 한 달에 어느 정도인가요?" },
    { key: "fixedCosts", label: "매장은 어디에 있고, 임대료 등 매달 나가는 고정비는 얼마인가요?" },
    { key: "stockWaste", label: "재고와 버리는 양은 어느 정도인가요?" },
    { key: "profit", label: "실제로 남는 돈과 개선하고 싶은 점은 무엇인가요?" },
  ],
  "재창업 준비자": [
    { key: "experience", label: "이전에 어떤 업종을 얼마 동안 운영하셨나요?" },
    { key: "failure", label: "이전 사업이 어려웠거나 종료된 원인은 무엇이며, 원인을 점검해 보셨나요?" },
    { key: "retryItem", label: "이번에 다시 도전하려는 업종과 아이템은 무엇인가요?" },
    { key: "retryFunds", label: "재도전에 쓸 수 있는 자금은 어느 정도인가요?" },
    { key: "risks", label: "다시 시작할 때 가장 조심하고 싶은 위험은 무엇인가요?" },
  ],
  "창업 방향을 고민 중인 사람": [
    { key: "motivation", label: "창업을 고민하게 된 이유는 무엇인가요?" },
    { key: "strength", label: "해 보신 일이나 잘하는 일은 무엇인가요?" },
    { key: "interest", label: "관심 있는 업종이나 아이템이 있나요?" },
    { key: "availableFunds", label: "쓸 수 있는 자금과 희망 지역은 어떻게 되나요?" },
    { key: "goals", label: "원하는 수입과 일할 수 있는 시간은 어느 정도인가요?" },
  ],
} as const;
export function branchQuestions(type: string | undefined): readonly { key: string; label: string }[] {
  return type && type in BRANCH_QUESTIONS ? BRANCH_QUESTIONS[type as keyof typeof BRANCH_QUESTIONS] : [];
}
export const UNDECIDED = "아직 결정하지 않음";
export const AGE_GROUPS = ["20대", "30대", "40대", "50대", "60대", "70대 이상"] as const;
export const JOBS = ["직장인", "퇴직(예정)자", "자영업자", "취업 준비 중", "전업주부·경력단절", "기타"] as const;
export const CONSULT_METHODS = ["대면 상담", "전화 상담", "온라인 화상 상담"] as const;
export const PURPOSES = ["퇴직 후 제2의 인생 준비", "경제적 자립", "새로운 직업 도전", "기존 사업 재도전", "기타"] as const;
export const STAGES = ["창업을 생각하는 단계", "아이템을 결정한 단계", "상권 및 입지를 검토하는 단계", "사업계획을 준비하는 단계", "점포 계약 또는 개업을 앞둔 단계"] as const;
export const FUND_RANGES = ["3천만 원 미만", "3천만~5천만 원", "5천만~1억 원", "1억~2억 원", "2억 원 이상", UNDECIDED] as const;
export const YES_NO = ["예", "아니요", UNDECIDED] as const;
export const WORRIES = ["아이템 선택", "상권 분석", "경쟁업체 분석", "사업계획서 작성", "창업자금", "예상 매출과 수익", "창업 절차", "매출", "원가", "고정비", "재고", "폐기량", "수익 개선", "기타"] as const;
export const CONSULT_TIMES = ["오전 (9시~12시)", "오후 (13시~17시)", "저녁 (18시~20시)"] as const;
export const DIAGNOSIS_STATUSES = ["접수 완료", "상담 내용 확인 중", "상담 일정 조율 중", "추가 자료 요청", "상담 진행 완료", "취소 또는 종료", "상담 확인 중", "상담 완료", "신규 신청", "상담 예정", "분석 진행 중", "보고서 완료"] as const;
export const DIAGNOSIS_STEPS = ["기본 정보", "창업 목적", "준비 단계", "창업 아이템", "창업 지역", "자금 상황", "가장 큰 고민", "최종 확인"] as const;

const t = (max: number) => z.string().trim().max(max);
export const answersSchema = z.object({
  customerType: z.enum(CUSTOMER_TYPES).default("예비창업자"),
  branchAnswers: z.record(z.string().max(500)).default({}),
  investment: t(100).default(""),
  expectedProfit: t(100).default(""),
  shopSecured: z.enum(YES_NO).default(UNDECIDED),
  marketReview: z.enum(YES_NO).default(UNDECIDED),
  ageGroup: z.enum(AGE_GROUPS),
  job: z.enum(JOBS),
  method: z.enum(CONSULT_METHODS),
  homeRegion: t(60).min(1, "거주 지역 또는 희망 창업 지역을 적어 주세요."),
  purpose: z.enum(PURPOSES).default("기타"),
  purposeOther: t(100).default(""),
  stage: z.enum(STAGES).default("창업을 생각하는 단계"),
  itemUndecided: z.boolean(),
  industry: t(60).default(""),
  item: t(100).default(""),
  itemNote: t(200).default(""),
  regionUndecided: z.boolean(),
  sido: t(30).default(""),
  sigungu: t(30).default(""),
  area: t(60).default(""),
  funds: z.enum(FUND_RANGES).default(UNDECIDED),
  extraFunds: z.enum(FUND_RANGES).default(UNDECIDED),
  loan: z.enum(YES_NO).default(UNDECIDED),
  severance: z.enum(YES_NO).default(UNDECIDED),
  worries: z.array(z.enum(WORRIES)).min(1, "고민을 1개 이상 골라 주세요.").max(WORRIES.length),
  worryOther: t(200).default(""),
});
export type DiagnosisAnswers = z.infer<typeof answersSchema>;

export const requestSchema = z.object({
  answers: answersSchema,
  name: t(30).min(1, "이름을 적어 주세요."),
  phone: t(20).refine(isValidPhone, "연락처를 다시 확인해 주세요."),
  email: z.union([z.literal(""), z.string().trim().email("이메일 형식을 확인해 주세요.").max(120)]).default(""),
  method: z.enum(CONSULT_METHODS),
  region: t(60).default(""),
  date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default(""),
  time: z.union([z.literal(""), z.enum(CONSULT_TIMES)]).default(""),
  interest: z.enum(["기본 상담", "맞춤 분석", "종합 분석", "지속 관리 및 실행 지원", "상담 후 결정"]).default("상담 후 결정"),
  message: t(500).default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "개인정보 수집·이용에 동의해 주세요." }) }),
  marketingConsent: marketingConsentSchema,
});
export type DiagnosisRequest = z.infer<typeof requestSchema>;

/** Which answers a step needs before 다음 is allowed. Returns a friendly message or "". */
export function stepProblem(step: number, a: Partial<DiagnosisAnswers>): string {
  const question = branchQuestions(a.customerType)[step - 1];
  if (step > 0 && step < 6 && question) return a.branchAnswers?.[question.key]?.trim() ? "" : "답을 적어 주세요. 모르시면 ‘아직 모름’이라고 적어도 괜찮아요.";
  switch (step) {
    case 0: return !a.customerType ? "고객 유형을 골라 주세요." : !a.ageGroup || !a.job || !a.method ? "연령대, 현재 하시는 일, 상담 방식을 골라 주세요." : !a.homeRegion?.trim() ? "거주 지역 또는 희망 창업 지역을 적어 주세요." : "";
    case 1: return !a.purpose ? "창업 목적을 골라 주세요." : a.purpose === "기타" && !a.purposeOther?.trim() ? "기타 목적을 짧게 적어 주세요." : "";
    case 2: return a.stage ? "" : "지금 준비 단계를 골라 주세요.";
    case 3: return a.itemUndecided || a.industry?.trim() ? "" : "희망 업종을 적거나 '아직 결정하지 못함'을 눌러 주세요.";
    case 4: return a.regionUndecided || a.sido?.trim() ? "" : "시·도를 적거나 '지역 미정'을 눌러 주세요.";
    case 5: return a.funds && a.extraFunds && a.loan && a.severance ? "" : "네 가지 모두 골라 주세요. 모르시면 '아직 결정하지 않음'을 누르세요.";
    case 6: return a.worries?.length ? "" : "고민을 1개 이상 골라 주세요.";
    default: return "";
  }
}

/** Plain summary rows: restates answers only, never judges success. */
export function summarize(a: DiagnosisAnswers): { label: string; value: string }[] {
  const branch = branchQuestions(a.customerType);
  if (branch.length) return [
    { label: "고객 유형", value: a.customerType },
    { label: "기본 정보", value: `${a.ageGroup} · ${a.job} · ${a.homeRegion}` },
    { label: "희망 상담 방식", value: a.method },
    ...branch.map(q => ({ label: q.label, value: a.branchAnswers[q.key] || "기록 없음" })),
    { label: "가장 큰 고민", value: a.worries.join(", ") + (a.worryOther ? ` (${a.worryOther})` : "") },
  ];
  const region = a.regionUndecided ? "지역 미정" : [a.sido, a.sigungu, a.area].filter(Boolean).join(" ");
  const item = a.itemUndecided ? "아직 결정하지 못함" : [a.industry, a.item].filter(Boolean).join(" · ");
  return [
    { label: "기본 정보", value: `${a.ageGroup} · ${a.job} · ${a.homeRegion}` },
    { label: "희망 상담 방식", value: a.method },
    { label: "고객 유형", value: a.customerType },
    { label: "초기 투자비·예상 수익", value: `투자비 ${a.investment || "아직 모름"} · 예상 월 수익 ${a.expectedProfit || "아직 모름"}` },
    { label: "창업 목적", value: a.purpose === "기타" ? `기타 (${a.purposeOther})` : a.purpose },
    { label: "준비 단계", value: a.stage },
    { label: "창업 아이템", value: item + (a.itemNote ? ` (${a.itemNote})` : "") },
    { label: "창업 지역", value: region },
    { label: "점포·상권 점검", value: `점포 확보 ${a.shopSecured} · 상권·경쟁 분석 필요 ${a.marketReview}` },
    { label: "자금 상황", value: `보유 ${a.funds} · 추가 ${a.extraFunds} · 대출 ${a.loan} · 퇴직금 ${a.severance}` },
    { label: "가장 큰 고민", value: a.worries.join(", ") + (a.worryOther ? ` (${a.worryOther})` : "") },
  ];
}

/** Topics to prepare for the first consultation, derived only from chosen worries and stage. */
export function preparationTopics(a: DiagnosisAnswers): string[] {
  const map: Record<string, string> = {
    "아이템 선택": "관심 있는 업종 2~3개와 그 이유를 적어 오세요.",
    "상권 분석": "눈여겨본 동네나 점포 위치를 메모해 오세요.",
    "경쟁업체 분석": "근처에 비슷한 가게가 있다면 이름과 위치를 적어 오세요.",
    "사업계획서 작성": "지금까지 정리한 메모나 계획이 있다면 가져오세요.",
    "창업자금": "쓸 수 있는 돈과 빌릴 수 있는 돈을 대략 나눠 보세요.",
    "예상 매출과 수익": "한 달에 꼭 가져가고 싶은 생활비를 생각해 오세요.",
    "창업 절차": "언제쯤 문을 열고 싶은지 희망 시기를 정해 보세요.",
    "기타": "궁금한 점을 생각나는 대로 적어 오세요.",
  };
  const topics = a.worries.map((w) => map[w]).filter((v): v is string => Boolean(v));
  if (a.stage === "점포 계약 또는 개업을 앞둔 단계") topics.unshift("계약서 초안이나 점포 조건(보증금·임대료·권리금)을 준비해 오세요.");
  return topics;
}

export const AUDIENCE_CHECKLISTS = {
  startup: ["창업 준비: 아이템과 상권 확인", "점포 계약: 보증금·권리금·계약 조건 확인", "자금 준비: 초기 투자비와 운영 예비비 정리", "인허가: 업종별 허가·신고 및 사업자등록 확인", "창업 준비: 시장·상권·경쟁업체 조사", "자금 준비: 손익분기점 검토", "개업 준비: 설비·메뉴·가격과 개업 일정 점검"],
  owner: ["매출: 월별 매출과 잘 팔리는 상품 확인", "원가: 재료·상품별 원가 정리", "고정비: 임대료·인건비·관리비 확인", "재고: 현재 수량과 발주 기준 확인", "폐기량: 버리는 양과 원인 기록", "인건비: 인력과 근무 비용 확인", "고객 분석: 단골과 방문 흐름 확인", "수익 개선: 남는 돈과 실행할 개선 항목 정리"],
} as const;
export const DEFAULT_CHECKLIST = ["창업 아이템 검토", "시장 조사", "상권 분석", "경쟁업체 분석", "자금 계획 수립", "사업계획서 작성", "사업자등록 준비", "점포 계약 검토", "인테리어 및 설비 준비", "개업 준비"] as const;
export const CHECKLIST_STATUSES = ["준비 전", "진행 중", "완료"] as const;

export function checklistProgress(items: { done: boolean }[]): number {
  return items.length ? Math.round((items.filter((i) => i.done).length / items.length) * 100) : 0;
}
