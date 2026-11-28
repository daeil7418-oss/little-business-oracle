import { describe, expect, it } from "vitest";
import { CONSULTATION_INTERESTS, quickConsultationInput } from "@/lib/quick-consultation";

describe("simple consultation applications", () => {
  it.each(CONSULTATION_INTERESTS)("preserves the chosen %s interest in the existing consulting workflow", (interest) => {
    const result = quickConsultationInput("상담검증", "010-0000-1122", interest, true);
    expect(result.kind).toBe("consulting");
    if (result.kind !== "consulting") throw new Error("Wrong application kind");
    expect(result.concern).toContain(interest);
    expect(result.name).toBe("상담검증");
    expect(result.phone).toBe("010-0000-1122");
  });
  it("keeps consent required", () => {
    expect(() => quickConsultationInput("상담검증", "010-0000-1122", "신규창업", false)).toThrow();
  });
  it("requires a name and a valid contact number", () => {
    expect(() => quickConsultationInput("", "010-0000-1122", "가게인수", true)).toThrow();
    expect(() => quickConsultationInput("상담검증", "123", "경영개선", true)).toThrow();
  });
});