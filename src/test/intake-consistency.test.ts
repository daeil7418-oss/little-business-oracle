import { describe, it, expect } from "vitest";
import { CUSTOMER_TYPES, customerTypeLabel } from "@/lib/customer-types";
import { applicationSchema } from "@/lib/applications";
import { quickConsultationInput } from "@/lib/quick-consultation";
import { applicationPresentation } from "@/lib/application-presentation";
import { reportAreas } from "@/lib/client-report";

describe("customer/operator intake consistency", () => {
  it.each(CUSTOMER_TYPES)("preserves %s in consulting, lecture and quick intake", customerType => {
    for (const kind of ["consulting", "lecture"] as const) {
      const parsed = applicationSchema.parse({ kind, name: "검증", phone: "010-1234-5678", consent: true, applicantType: customerType, areas: ["수익성 분석"], industry: "", concern: "", lectureTitle: "강의" });
      expect(parsed.applicantType).toBe(customerType);
    }
    expect(quickConsultationInput("검증", "010-1234-5678", "신규창업", true, { customerType, method: "전화 상담", schedule: "12월 첫째 주", concern: "준비 비용" }).applicantType).toBe(customerType);
  });
  it("accepts legacy owner values without losing the current classification", () => {
    expect(customerTypeLabel("자영업자")).toBe("기존 자영업자");
    expect(customerTypeLabel("재창업 준비자")).toBe("재창업 준비자");
  });
  it("does not fabricate an analysis area for a quick consultation", () => {
    const input = quickConsultationInput("검증", "010-1234-5678", "가게인수", true);
    if (input.kind !== "consulting") throw new Error("Wrong kind");
    expect(input.areas).toEqual([]);
    expect(input.purpose).toBe("가게인수");
    expect(applicationSchema.safeParse({ ...input, purpose: undefined }).success).toBe(false);
  });
  it("recovers only explicitly recorded legacy answers", () => {
    const row = { applicant_type: "예비창업자", areas: ["수익성 분석"], consultation_purpose: "", consult_method: "", preferred_schedule_text: "", concern: "간편 상담 · 관심 분야: 가게인수 (세부 분석 분야는 상담 후 확인)\n고객 유형: 재창업 준비자 · 상담 방식: 전화 상담 · 희망 일정: 12월 첫째 주\n주요 상담 내용: 준비 비용" };
    expect(applicationPresentation(row)).toMatchObject({ applicant_type: "재창업 준비자", areas: [], consultation_purpose: "가게인수", consult_method: "전화 상담", preferred_schedule_text: "12월 첫째 주", concern: "준비 비용" });
    expect(row.areas).toEqual(["수익성 분석"]);
  });
  it("retains the two non-calculated areas in report opinions", () => {
    expect(reportAreas(["초기 비용·창업/인수 점검", "장부·숫자 파악 기초"]).map(area => area.view)).toEqual(["startup-cost", "bookkeeping"]);
  });
});