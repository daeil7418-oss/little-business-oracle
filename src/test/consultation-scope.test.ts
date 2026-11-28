import { describe, expect, it } from "vitest";
import { CONSULTATION_SCOPE, PROPOSED_SERVICE_PRICES, PROPOSED_PRICES_CONFIRMED } from "@/lib/consultation-scope";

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

describe("suggested launch prices", () => {
  it("does not treat suggested prices as confirmed sale prices", () => {
    expect(PROPOSED_PRICES_CONFIRMED).toBe(false);
  });
  it("suggests 99000 won for basic consultation", () => {
    expect(PROPOSED_SERVICE_PRICES.find((p) => p.key === "basic")?.amount).toBe(99_000);
  });
  it("suggests custom analysis from 330000 won", () => {
    expect(PROPOSED_SERVICE_PRICES.find((p) => p.key === "custom")).toMatchObject({ amount: 330_000, startingFrom: true });
  });
  it("suggests comprehensive analysis from 550000 won", () => {
    expect(PROPOSED_SERVICE_PRICES.find((p) => p.key === "comprehensive")).toMatchObject({ amount: 550_000, startingFrom: true });
  });
  it("suggests monthly management from 220000 won", () => {
    expect(PROPOSED_SERVICE_PRICES.find((p) => p.key === "ongoing")).toMatchObject({ amount: 220_000, monthly: true, startingFrom: true });
  });
});