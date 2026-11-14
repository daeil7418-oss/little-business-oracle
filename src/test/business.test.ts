import { describe, expect, it } from "vitest";
import {
  metrics,
  depletion,
  recommendedOrder,
  normalizeRows,
  normalizeInventory,
  categoryComparison,
  trendData,
  linkInventoryCosts,
} from "../lib/business";
describe("Business calculations", () => {
  const stock = normalizeInventory([
    { 기준일: "2026-01-01", 상품명: "라떼", 카테고리: "음료", 현재재고: 20, 단위원가: "1,000원" },
    { 기준일: "2026-02-01", 상품명: "라떼", 카테고리: "음료", 현재재고: 10, 단위원가: 1500 },
  ]);
  const sales = normalizeRows([
    { 거래일: "2026-01-15", 상품명: "라떼", 카테고리: "음료", 판매수량: 10, 매출: 50000 },
    { 거래일: "2026-02-15", 상품명: "라떼", 카테고리: "음료", 판매수량: 20, 매출: 100000 },
  ]);
  it("multiplies dated inventory unit cost by sold quantity", () => {
    expect(linkInventoryCosts(sales, stock).map((r) => r.cost)).toEqual([10000, 30000]);
    expect(sales[0]?.cost).toBeNull();
  });
  it("keeps explicit sales cost ahead of inventory cost", () => {
    const base = sales[0];
    if (!base) throw new Error("Missing test sale");
    expect(linkInventoryCosts([{ ...base, cost: 5000 }], stock)[0]?.cost).toBe(5000);
  });
  it("does not match future, unlike-unit or unlike-category inventory", () => {
    expect(
      linkInventoryCosts(
        sales,
        stock.map((r) => ({ ...r, unit: "kg" })),
      )[0]?.cost,
    ).toBeNull();
    expect(
      linkInventoryCosts(
        sales,
        stock.map((r) => ({ ...r, category: "식품" })),
      )[0]?.cost,
    ).toBeNull();
    expect(
      linkInventoryCosts(
        sales,
        stock.map((r) => ({ ...r, date: "2026-03-01" })),
      )[0]?.cost,
    ).toBeNull();
  });
  it("calculates monthly and weighted quarterly margin from linked costs", () => {
    expect(trendData(sales, stock, "month").rows.map((r) => r.margin)).toEqual([80, 70]);
    expect(trendData(sales, stock, "quarter").rows[0]?.margin).toBeCloseTo(73.333333);
    expect(categoryComparison(sales, stock)[0]?.cost).toBe(40000);
  });
  it("leaves incomplete period costs unknown and excludes refunds", () => {
    const base = sales[0];
    if (!base) throw new Error("Missing test sale");
    expect(
      trendData([...sales, { ...base, product: "미등록" }], stock, "month").rows[0]?.margin,
    ).toBeNull();
    expect(
      trendData([...sales, { ...base, amount: 99999, cancelled: true }], stock, "month").rows[0]
        ?.revenue,
    ).toBe(50000);
  });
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
