import { describe, expect, it } from "vitest";
import { createConsentRecord } from "@/lib/customer-consent";
import { applicationSchema } from "@/lib/applications";
import { quickConsultationInput } from "@/lib/quick-consultation";
import { answersSchema, requestSchema } from "@/lib/diagnosis";

const application = { kind: "consulting", applicantType: "예비창업자", name: "동의검증", phone: "010-0000-4455", areas: ["수익성 분석"], industry: "", concern: "", consent: true };
describe("separate privacy and Kakao marketing consent", () => {
  it("requires privacy consent even if marketing is accepted", () => {
    expect(applicationSchema.safeParse({ ...application, consent: false, marketingConsent: true }).success).toBe(false);
  });
  it("does not require marketing consent to apply", () => {
    expect(applicationSchema.parse(application).marketingConsent).toBe(false);
  });
  it("preserves an explicitly chosen marketing consent in quick applications", () => {
    expect(quickConsultationInput("동의검증", "010-0000-4455", "신규창업", true, undefined, true).marketingConsent).toBe(true);
    expect(quickConsultationInput("동의검증", "010-0000-4455", "신규창업", true).marketingConsent).toBe(false);
  });
  it("records Kakao as the consented information channel", () => {
    const record = createConsentRecord(true, "2026-11-28T07:19:00.000Z");
    expect(record.marketing).toEqual({ accepted: true, channel: "kakao", acceptedAt: "2026-11-28T07:19:00.000Z" });
  });
  it("never records a marketing acceptance date for a declined choice", () => {
    expect(createConsentRecord(false, "2026-11-28T07:19:00.000Z").marketing.acceptedAt).toBeNull();
  });
  it("also keeps marketing optional in diagnosis requests", () => {
    const answers = answersSchema.parse({ ageGroup: "50대", job: "직장인", method: "대면 상담", homeRegion: "양평", itemUndecided: true, regionUndecided: true, worries: ["창업자금"] });
    const request = { answers, name: "동의검증", phone: "010-0000-4455", method: "대면 상담", consent: true };
    expect(requestSchema.parse(request).marketingConsent).toBe(false);
    expect(requestSchema.parse({ ...request, marketingConsent: true }).marketingConsent).toBe(true);
  });
});