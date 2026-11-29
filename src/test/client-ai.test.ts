import { describe, expect, it } from "vitest";
import { buildClientAiSummary } from "@/lib/client-ai";
import { canUseBusinessContext } from "@/lib/consultation-context";
import type { Sale } from "@/lib/business";
const app = {
  industry: "음식점",
  concern: "김사장 010-1234-5678 owner@example.com 매출은 늘었는데 남는 돈이 적어요",
  areas: ["수익성 분석"],
  name: "김사장",
  phone: "010-1234-5678",
};
const sale: Sale = {
  date: "2026-11-01",
  product: "국밥",
  category: "식사",
  unit: "그릇",
  quantity: 10,
  amount: 100000,
  cost: null,
  transactions: 10,
  cancelled: false,
};
describe("client AI boundaries", () => {
  it("sends aggregates rather than ledger rows and excludes applicant identity", () => {
    const summary = buildClientAiSummary(app, [sale], []);
    const text = JSON.stringify(summary);
    expect(summary.topProducts).toEqual([{ product: "국밥", revenue: 100000 }]);
    expect(text).not.toContain("김사장");
    expect(text).not.toContain("010-1234-5678");
    expect(text).not.toContain("owner@example.com");
    expect(text).not.toContain('"quantity"');
    expect(text).not.toContain('"cancelled"');
  });
  it("preserves unknown margin instead of inventing profit", () => {
    const summary = buildClientAiSummary(app, [sale], []);
    expect(summary.sales).toMatchObject({ revenue: 100000, grossProfit: null, margin: null });
  });
  it("links only inventory cost available on or before the sale", () => {
    const inventory = [
      {
        date: "2026-10-31",
        name: "국밥",
        category: "식사",
        unit: "그릇",
        stock: 10,
        daily: 2,
        lead: 1,
        safety: 2,
        incoming: 0,
        unitCost: 6000,
      },
      {
        date: "2026-11-02",
        name: "국밥",
        category: "식사",
        unit: "그릇",
        stock: 5,
        daily: 2,
        lead: 1,
        safety: 2,
        incoming: 0,
        unitCost: 9000,
      },
    ];
    expect(buildClientAiSummary(app, [sale], inventory).sales).toMatchObject({
      revenue: 100000,
      grossProfit: 40000,
      margin: 40,
    });
  });
  it("reports missing client data without falling back to operator or demo data", () => {
    expect(buildClientAiSummary(app, [], []).sales).toBe("기록 없음");
    expect(buildClientAiSummary(app, [], []).inventory).toBe("기록 없음");
  });
  it("never uses operator context in customer or startup chat", () => {
    expect(canUseBusinessContext("customer", true)).toBe(false);
    expect(canUseBusinessContext("startup", true)).toBe(false);
    expect(canUseBusinessContext("business", false)).toBe(false);
    expect(canUseBusinessContext("business", true)).toBe(true);
  });
});
