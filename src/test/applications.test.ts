import { describe, expect, it } from "vitest";
import { applicationSchema, canProceedAreas, LECTURES, toggleArea } from "@/lib/applications";

describe("application rules", () => {
  it("toggles areas on and off and needs at least one to continue", () => {
    let s = toggleArea([], "수익성 분석");
    s = toggleArea(s, "재고·발주 관리");
    expect(s).toEqual(["수익성 분석", "재고·발주 관리"]);
    expect(canProceedAreas(s)).toBe(true);
    expect(canProceedAreas(toggleArea(toggleArea(s, "수익성 분석"), "재고·발주 관리"))).toBe(false);
  });
  it("rejects an application without privacy consent", () => {
    const r = applicationSchema.safeParse({ kind: "lecture", applicantType: "자영업자", name: "가", phone: "010-1234-5678", consent: false, lectureTitle: LECTURES[0].title });
    expect(r.success).toBe(false);
  });
  it("requires a phone number", () => {
    const r = applicationSchema.safeParse({ kind: "lecture", applicantType: "자영업자", name: "가", phone: "", consent: true, lectureTitle: LECTURES[0].title });
    expect(r.success).toBe(false);
  });
  it("has two example lectures", () => expect(LECTURES).toHaveLength(2));
});
