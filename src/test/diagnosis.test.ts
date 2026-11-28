import { describe, expect, it } from "vitest";
import { CUSTOMER_TYPES, DIAGNOSIS_STEPS, branchQuestions, answersSchema, checklistProgress, preparationTopics, requestSchema, stepProblem, summarize, type DiagnosisAnswers } from "@/lib/diagnosis";

const answers: DiagnosisAnswers = answersSchema.parse({
  ageGroup: "50대", job: "퇴직(예정)자", method: "대면 상담", homeRegion: "양평",
  purpose: "퇴직 후 제2의 인생 준비", stage: "점포 계약 또는 개업을 앞둔 단계",
  itemUndecided: true, regionUndecided: true,
  funds: "아직 결정하지 않음", extraFunds: "아직 결정하지 않음", loan: "아직 결정하지 않음", severance: "예",
  worries: ["창업자금"],
});

describe("startup diagnosis", () => {
  it("offers exactly the four requested customer types", () => {
    expect(CUSTOMER_TYPES).toEqual(["예비창업자", "기존 자영업자", "재창업 준비자", "창업 방향을 고민 중인 사람"]);
  });
  it("retains eight steps for every audience", () => {
    expect(DIAGNOSIS_STEPS.length).toBe(8);
  });
  it("requires operating data for an existing owner instead of a startup purpose", () => {
    expect(stepProblem(1, { customerType: "기존 자영업자", branchAnswers: {} })).not.toBe("");
    expect(stepProblem(1, { customerType: "기존 자영업자", branchAnswers: { sales: "월 2200만원" } })).toBe("");
  });
  it("summarizes reopening history from the entered answer, not startup defaults", () => {
    const a = answersSchema.parse({ ...answers, customerType: "재창업 준비자", branchAnswers: { experience: "분식점 5년", failure: "임대료 부담" } });
    const values = summarize(a).map(r => r.value);
    expect(values).toContain("분식점 5년");
    expect(values).toContain("임대료 부담");
    expect(values).not.toContain("퇴직 후 제2의 인생 준비");
    expect(branchQuestions("재창업 준비자").map(q => q.key)).toEqual(["experience", "failure", "retryItem", "retryFunds", "risks"]);
  });
  it("lets undecided item, region and funds pass", () => {
    expect([3, 4, 5].map((s) => stepProblem(s, answers))).toEqual(["", "", ""]);
  });
  it("blocks next without an item unless undecided", () => {
    expect(stepProblem(3, { itemUndecided: false, industry: "" })).not.toBe("");
  });
  it("requires at least one worry", () => {
    expect(stepProblem(6, { worries: [] })).not.toBe("");
  });
  it("summarizes answers without judging success", () => {
    const text = summarize(answers).map((r) => r.value).join(" ");
    expect(text).toContain("지역 미정");
    expect(text).not.toMatch(/성공|가능성/);
  });
  it("adds a contract topic for stores about to open", () => {
    expect(preparationTopics(answers)[0]).toContain("계약서");
  });
  it("requires consent and a valid phone", () => {
    const base = { answers, name: "홍길동", phone: "010-1234-5678", method: "대면 상담" };
    expect(requestSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(requestSchema.safeParse({ ...base, phone: "123", consent: true }).success).toBe(false);
    expect(requestSchema.safeParse({ ...base, consent: true }).success).toBe(true);
  });
  it("computes checklist progress", () => {
    expect(checklistProgress([{ done: true }, { done: false }, { done: false }, { done: true }])).toBe(50);
    expect(checklistProgress([])).toBe(0);
  });
});
