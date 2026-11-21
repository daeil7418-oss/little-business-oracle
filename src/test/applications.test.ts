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

import { fileProblem } from "@/lib/applications";
describe("consulting file upload rules", () => {
  it("accepts sales excel, csv, pdf and photos", () => {
    for (const n of ["매출.xlsx", "a.xls", "b.csv", "c.pdf", "d.jpg", "e.PNG", "f.heic"]) expect(fileProblem(n, 1000, 0)).toBeNull();
  });
  it("rejects other file types, files over 20MB, and an 11th file", () => {
    expect(fileProblem("a.exe", 1000, 0)).not.toBeNull();
    expect(fileProblem("a.pdf", 20 * 1024 * 1024 + 1, 0)).not.toBeNull();
    expect(fileProblem("a.pdf", 1000, 10)).not.toBeNull();
  });
});

import { clientTabs, displayName } from "@/lib/clients";
describe("client businesses", () => {
  it("shows the business name, or the applicant name when none was given", () => {
    expect(displayName({ business_name: "행복분식", name: "김영희" })).toBe("행복분식");
    expect(displayName({ business_name: "", name: "김영희" })).toBe("김영희");
  });
  it("shows tabs only for the areas the client chose", () => {
    expect(clientTabs(["수익성 분석", "매출·상품 분석"]).map((t) => t.view)).toEqual(["sales", "profit"]);
    expect(clientTabs([])).toEqual([]);
  });
});
