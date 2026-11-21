import { describe, expect, it } from "vitest";
import { calculateDailyStartupCustomers } from "@/lib/startup-calculations";

describe("startup customer calculation", () => {
  it("calculates ten daily customers from 3 million won fixed costs, a 10,000 won ticket, and 30 days", () => {
    expect(
      calculateDailyStartupCustomers("월 고정비 300만 원, 객단가 1만 원, 30일 영업"),
    ).toMatchObject({
      monthlyFixedCost: 3000000,
      averageTicket: 10000,
      operatingDays: 30,
      dailyCustomers: 10,
    });
  });

  it("rounds up because a fraction of a customer cannot cover the fixed cost", () => {
    expect(
      calculateDailyStartupCustomers("월 고정비 300만원, 객단가 9,000원, 30일 기준")
        ?.dailyCustomers,
    ).toBe(12);
  });

  it("does not invent a result when an input is missing", () => {
    expect(calculateDailyStartupCustomers("월 고정비 300만 원, 30일 영업")).toBeNull();
  });
});
