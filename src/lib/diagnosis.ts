import { z } from "zod";
import { isValidPhone } from "@/lib/applications";

/** Browser-safe rules for the 8-step startup diagnosis and consultation request. */
export const UNDECIDED = "아직 결정하지 않음";
export const AGE_GROUPS = ["20대", "30대", "40대", "50대", "60대", "70대 이상"] as const;
export const JOBS = ["직장인", "퇴직(예정)자", "자영업자", "취업 준비 중", "전업주부·경력단절", "기타"] as const;
export const CONSULT_METHODS = ["대면 상담", "전화 상담", "온라인 화상 상담"] as const;
export const PURPOSES = ["퇴직 후 제2의 인생 준비", "경제적 자립", "새로운 직업 도전", "기존 사업 재도전", "기타"] as const;
export const STAGES = ["창업을 생각하는 단계", "아이템을 결정한 단계", "상권 및 입지를 검토하는 단계", "사업계획을 준비하는 단계", "점포 계약 또는 개업을 앞둔 단계"] as const;
export const FUND_RANGES = ["3천만 원 미만", "3천만~5천만 원", "5천만~1억 원", "1억~2억 원", "2억 원 이상", UNDECIDED] as const;
export const YES_NO = ["예", "아니요", UNDECIDED] as const;
export const WORRIES = ["아이템 선택", "상권 분석", "경쟁업체 분석", "사업계획서 작성", "창업자금", "예상 매출과 수익", "창업 절차", "기타"] as const;
export const CONSULT_TIMES = ["오전 (9시~12시)", "오후 (13시~17시)", "저녁 (18시~20시)"] as const;
export const DIAGNOSIS_STATUSES = ["신규 신청", "상담 예정", "분석 진행 중", "보고서 완료"] as const;
export const DIAGNOSIS_STEPS = ["기본 정보", "창업 목적", "준비 단계", "창업 아이템", "창업 지역", "자금 상황", "가장 큰 고민", "최종 확인"] as const;

const t = (max: number) => z.string().trim().max(max);
export const answersSchema = z.object({
  ageGroup: z.enum(AGE_GROUPS),
  job: z.enum(JOBS),
  method: z.enum(CONSULT_METHODS),
  homeRegion: t(60).min(1, "거주 지역 또는 희망 창업 지역을 적어 주세요."),
  purpose: z.enum(PURPOSES),
  purposeOther: t(100).default(""),
  stage: z.enum(STAGES),
  itemUndecided: z.boolean(),
  industry: t(60).default(""),
  item: t(100).default(""),
  itemNote: t(200).default(""),
  regionUndecided: z.boolean(),
  sido: t(30).default(""),
  sigungu: t(30).default(""),
  area: t(60).default(""),
  funds: z.enum(FUND_RANGES),
  extraFunds: z.enum(FUND_RANGES),
  loan: z.enum(YES_NO),
  severance: z.enum(YES_NO),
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
  message: t(500).default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "개인정보 수집·이용에 동의해 주세요." }) }),
});
export type DiagnosisRequest = z.infer<typeof requestSchema>;

/** Which answers a step needs before 다음 is allowed. Returns a friendly message or "". */
export function stepProblem(step: number, a: Partial<DiagnosisAnswers>): string {
  switch (step) {
    case 0: return !a.ageGroup || !a.job || !a.method ? "연령대, 현재 하시는 일, 상담 방식을 골라 주세요." : !a.homeRegion?.trim() ? "거주 지역 또는 희망 창업 지역을 적어 주세요." : "";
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
  const region = a.regionUndecided ? "지역 미정" : [a.sido, a.sigungu, a.area].filter(Boolean).join(" ");
  const item = a.itemUndecided ? "아직 결정하지 못함" : [a.industry, a.item].filter(Boolean).join(" · ");
  return [
    { label: "기본 정보", value: `${a.ageGroup} · ${a.job} · ${a.homeRegion}` },
    { label: "희망 상담 방식", value: a.method },
    { label: "창업 목적", value: a.purpose === "기타" ? `기타 (${a.purposeOther})` : a.purpose },
    { label: "준비 단계", value: a.stage },
    { label: "창업 아이템", value: item + (a.itemNote ? ` (${a.itemNote})` : "") },
    { label: "창업 지역", value: region },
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

export const DEFAULT_CHECKLIST = ["창업 아이템 검토", "시장 조사", "상권 분석", "경쟁업체 분석", "자금 계획 수립", "사업계획서 작성", "사업자등록 준비", "점포 계약 검토", "인테리어 및 설비 준비", "개업 준비"] as const;
export const CHECKLIST_STATUSES = ["준비 전", "진행 중", "완료"] as const;

export function checklistProgress(items: { done: boolean }[]): number {
  return items.length ? Math.round((items.filter((i) => i.done).length / items.length) * 100) : 0;
}
