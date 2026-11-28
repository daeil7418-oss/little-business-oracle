import { describe, expect, it } from "vitest";
import { answersSchema, checklistProgress, preparationTopics, requestSchema, stepProblem, summarize, type DiagnosisAnswers } from "@/lib/diagnosis";

const answers: DiagnosisAnswers = answersSchema.parse({
  ageGroup: "50대", job: "퇴직(예정)자", method: "대면 상담", homeRegion: "양평",
  purpose: "퇴직 후 제2의 인생 준비", stage: "점포 계약 또는 개업을 앞둔 단계",
  itemUndecided: true, regionUndecided: true,
  funds: "아직 결정하지 않음", extraFunds: "아직 결정하지 않음", loan: "아직 결정하지 않음", severance: "예",
  worries: ["창업자금"],
});

describe("startup diagnosis", () => {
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
