import { describe, expect, it } from "vitest";
import {
  metrics,
  depletion,
  recommendedOrder,
  normalizeRows,
  normalizeInventory,
  categoryComparison,
  trendData,
} from "../lib/business";
describe("Business calculations", () => {
  it("compares category revenue, cost and gross margin", () => {
    const result = categoryComparison(
      normalizeRows([
        { date: "2026-01-01", amount: 10000, cost: 4000, category: "음료" },
        { date: "2026-01-02", amount: 8000, cost: 2000, category: "베이커리" },
      ]),
      [],
    );
    expect(result.find((r) => r.category === "음료")?.margin).toBe(60);
    expect(result.find((r) => r.category === "베이커리")?.cost).toBe(2000);
  });
  it("groups sales into calendar quarters", () => {
    const result = trendData(
      normalizeRows([
        { date: "2026-01-01", amount: 10000 },
        { date: "2026-03-01", amount: 20000 },
        { date: "2026-04-01", amount: 5000 },
      ]),
      [],
      "quarter",
    );
    expect(result.rows.map((r) => [r.period, r.revenue])).toEqual([
      ["2026-Q1", 30000],
      ["2026-Q2", 5000],
    ]);
  });
  it("uses latest inventory snapshots without adding different units", () => {
    const rows = normalizeInventory([
      { date: "2026-01-01", name: "우유", stock: 10, unit: "개", category: "음료" },
      { date: "2026-01-31", name: "우유", stock: 4, unit: "개", category: "음료" },
      { date: "2026-01-31", name: "원두", stock: 2, unit: "kg", category: "음료" },
    ]);
    expect(categoryComparison([], rows)[0]?.inventory).toEqual([
      { unit: "개", stock: 4 },
      { unit: "kg", stock: 2 },
    ]);
    expect(trendData([], rows, "month").rows[0]).toMatchObject({ 개: 4, kg: 2 });
  });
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
