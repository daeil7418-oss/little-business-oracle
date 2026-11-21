import { describe, expect, it } from "vitest";
import { normalizeRows, type Sale } from "@/lib/business";
import { salesBackupRows } from "@/lib/sales-backup";

describe("sales Excel backup", () => {
  it("keeps every sales, cost, cancellation, and unit value through an export/import round trip", () => {
    const original: Sale[] = [
      {
        date: "2026-11-20",
        category: "식사",
        product: "돼지국밥",
        quantity: 200,
        amount: 2000000,
        cost: 1200000,
        transactions: 200,
        cancelled: false,
        unit: "그릇",
      },
      {
        date: "2026-11-20",
        category: "식사",
        product: "비빔밥",
        quantity: 20,
        amount: 200000,
        cost: null,
        transactions: 20,
        cancelled: true,
        unit: "그릇",
      },
    ];

    const restored = normalizeRows(salesBackupRows(original));
    expect(restored).toHaveLength(2);
    expect(restored).toEqual(original);
  });
});
