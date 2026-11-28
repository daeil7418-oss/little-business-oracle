/** Actual service charging boundaries, independent of presentation wording. */
export const CONSULTATION_SCOPE = {
  initialDirection: { paid: false },
  detailedAnalysis: { paid: true },
  report: { paid: true },
  onsiteAccompaniment: { paid: true },
} as const;

/** Suggested launch prices only; these are not checkout or confirmed sale prices. */
export const PROPOSED_SERVICE_PRICES = [
  { key: "basic", name: "기본 상담", amount: 99_000, monthly: false, startingFrom: false },
  { key: "custom", name: "맞춤 분석", amount: 330_000, monthly: false, startingFrom: true },
  { key: "comprehensive", name: "종합 분석", amount: 550_000, monthly: false, startingFrom: true },
  { key: "ongoing", name: "지속 관리", amount: 220_000, monthly: true, startingFrom: true },
] as const;
export const PROPOSED_PRICES_CONFIRMED = false;