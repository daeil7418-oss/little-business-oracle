import { describe, expect, it } from "vitest";
import { CONSULTATION_SCOPE } from "@/lib/consultation-scope";

describe("confirmed consultation charging boundaries", () => {
  it("keeps initial situation checking and direction free", () => {
    expect(CONSULTATION_SCOPE.initialDirection.paid).toBe(false);
  });
  it("requires a paid quote for detailed analysis", () => {
    expect(CONSULTATION_SCOPE.detailedAnalysis.paid).toBe(true);
  });
  it("requires a paid quote for a report", () => {
    expect(CONSULTATION_SCOPE.report.paid).toBe(true);
  });
  it("requires a paid quote for onsite accompaniment", () => {
    expect(CONSULTATION_SCOPE.onsiteAccompaniment.paid).toBe(true);
  });
});