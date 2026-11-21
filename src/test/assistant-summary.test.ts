import { describe, expect, it } from "vitest";
import { buildBusinessSummary, buildTodayTasks } from "@/lib/assistant-summary";
import type { Sale } from "@/lib/business";

const now = new Date("2026-11-21T02:00:00.000Z");
const sale = (date: string, amount: number, transactions = 1): Sale => ({
  date,
  product: "원본 장부의 개별 상품명",
  quantity: 1,
  amount,
  cost: null,
  transactions,
  cancelled: false,
  category: "서비스",
  unit: "건",
});

describe("AI assistant aggregate summary", () => {
  it("reports applicant comparisons as missing records instead of zero people", () => {
    const summary = buildBusinessSummary([], [], now);
    expect(summary.applicants.status).toBe("기록 없음");
    expect(summary.applicants.yesterday).toBeNull();
    expect(summary.applicants.thisWeek).toBeNull();
    expect(summary.applicants.lastWeek).toBeNull();
  });

  it("calculates this week and last week from Monday through the KST briefing date", () => {
    const summary = buildBusinessSummary(
      [sale("2026-11-20", 200000, 4), sale("2026-11-12", 100000, 2)],
      [],
      now,
    );
    expect(summary.sales.thisWeek).toMatchObject({
      revenue: 200000,
      transactions: 4,
      recordCount: 1,
    });
    expect(summary.sales.lastWeek).toMatchObject({
      revenue: 100000,
      transactions: 2,
      recordCount: 1,
    });
  });

  it("calculates this month and the full previous month separately", () => {
    const summary = buildBusinessSummary(
      [sale("2026-11-01", 300000), sale("2026-10-31", 400000)],
      [],
      now,
    );
    expect(summary.sales.thisMonth).toMatchObject({ revenue: 300000, recordCount: 1 });
    expect(summary.sales.lastMonth).toMatchObject({
      startDate: "2026-10-01",
      endDate: "2026-10-31",
      revenue: 400000,
      recordCount: 1,
    });
  });

  it("does not expose raw sales rows or individual sale product names", () => {
    const summary = buildBusinessSummary([sale("2026-11-20", 100000)], [], now);
    expect(JSON.stringify(summary)).not.toContain("원본 장부의 개별 상품명");
    expect(summary).not.toHaveProperty("rows");
  });

  it("marks rainy-day sales unavailable without historical rainfall records", () => {
    const summary = buildBusinessSummary([sale("2026-11-20", 100000)], [], now);
    expect(summary.rainyDaySales.status).toBe("기록 없음");
  });

  it("limits daily tasks to three and attaches numeric evidence to each", () => {
    const tasks = buildTodayTasks(buildBusinessSummary([], [], now), 2);
    expect(tasks).toHaveLength(3);
    for (const task of tasks) expect(task.evidence).toMatch(/\d/);
    expect(tasks.some((task) => task.evidence.includes("2건"))).toBe(true);
  });
});
