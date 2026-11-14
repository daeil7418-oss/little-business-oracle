import { describe, expect, it } from "vitest";
import { metrics, depletion, recommendedOrder, normalizeRows } from "../lib/business";
describe("Business calculations", () => {
  it("excludes cancelled and refunded sales", () => {
    expect(
      metrics(
        normalizeRows([
          { date: "2026-11-01", amount: 10000 },
          { date: "2026-11-01", amount: 3000, status: "refunded" },
        ]),
      ).revenue,
    ).toBe(10000);
  });
  it("calculates gross profit and margin from sales cost", () => {
    const m = metrics(
      normalizeRows([{ date: "2026-11-01", amount: 10000, cost: 4000, transactions: 2 }]),
    );
    expect(m.grossProfit).toBe(6000);
    expect(m.margin).toBe(60);
    expect(m.average).toBe(5000);
  });
  it("does not invent a profit when costs are absent", () => {
    expect(metrics(normalizeRows([{ date: "2026-11-01", amount: 10000 }])).grossProfit).toBeNull();
  });
  it("uses stock divided by average daily sales", () => {
    expect(depletion(24, 8)).toBe(3);
    expect(depletion(24, 0)).toBeNull();
  });
  it("subtracts current and incoming stock from demand and safety stock", () => {
    expect(recommendedOrder(100, 20, 30, 10)).toBe(80);
    expect(recommendedOrder(10, 0, 30, 0)).toBe(0);
  });
});
