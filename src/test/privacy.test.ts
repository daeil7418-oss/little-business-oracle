import { describe, expect, it } from "vitest";
import { redactPersonalInfo } from "@/lib/privacy";

describe("consultation privacy", () => {
  it("hides a founder name before a question is displayed or stored", () => {
    expect(redactPersonalInfo("창업자 이름: 김사장, 부산 창업 상담")).toBe(
      "창업자 이름: [이름 비공개], 부산 창업 상담",
    );
  });

  it("hides Korean phone numbers and email addresses", () => {
    const result = redactPersonalInfo("010-1234-5678, 02-123-4567, founder@example.com");
    expect(result).not.toContain("010-1234-5678");
    expect(result).not.toContain("02-123-4567");
    expect(result).not.toContain("founder@example.com");
    expect(result).toContain("[연락처 비공개]");
    expect(result).toContain("[이메일 비공개]");
  });

  it("keeps business questions and calculation inputs unchanged", () => {
    const question = "부산 국밥집, 월 고정비 300만 원, 객단가 1만 원, 30일 기준";
    expect(redactPersonalInfo(question)).toBe(question);
  });
});
