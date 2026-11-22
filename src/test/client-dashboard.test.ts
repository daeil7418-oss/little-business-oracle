import { describe, expect, it } from "vitest";
import { dashboardAvailability } from "@/lib/client-dashboard";
import type { Sale } from "@/lib/business";

const sale: Sale = { date: "2026-11-01", product: "가상상품", quantity: 2, amount: 20000, cost: 8000, transactions: 1, cancelled: false };
describe("client dashboard data boundaries", () => {
  it("never uses own or sample rows without a selected client", () => {
    expect(dashboardAvailability(null, [sale], [])).toEqual({ sales: false, inventory: false, profit: false, operations: false });
  });
  it("shows sales and known profit but not absent stock or customer data", () => {
    expect(dashboardAvailability("client", [sale], [])).toEqual({ sales: true, inventory: false, profit: true, operations: false });
  });
  it("does not invent profit when sales costs are unknown", () => {
    expect(dashboardAvailability("client", [{ ...sale, cost: null }], []).profit).toBe(false);
  });
  it("shows no cards for a client without data", () => {
    expect(dashboardAvailability("empty", [], [])).toEqual({ sales: false, inventory: false, profit: false, operations: false });
  });
});