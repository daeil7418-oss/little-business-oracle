import { describe, expect, it } from "vitest";
import { CONSULTATION_SCOPE, PROPOSED_SERVICE_PRICES, PROPOSED_PRICES_CONFIRMED, PROPOSED_CONSULTATION_MINUTES, CONSULTATION_RETENTION_YEARS_AFTER_END, SERVICE_CONTACT } from "@/lib/consultation-scope";

describe("confirmed consultation charging boundaries", () => {
  it("uses the provided representative contact for service and privacy enquiries", () => {
    expect(SERVICE_CONTACT.phone).toBe("010-6221-3324");
    expect(SERVICE_CONTACT.href).toBe("tel:01062213324");
  });
  it("retains consultation information for one year after consultation ends", () => {
    expect(CONSULTATION_RETENTION_YEARS_AFTER_END).toBe(1);
  });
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
  it("proposes a 10 to 15 minute free preliminary consultation", () => {
    expect(PROPOSED_CONSULTATION_MINUTES.free).toEqual({ min: 10, max: 15 });
  });
  it("proposes 60 minutes for basic consultation", () => {
    expect(PROPOSED_CONSULTATION_MINUTES.basic).toBe(60);
  });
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