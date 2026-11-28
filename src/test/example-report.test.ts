import { describe, expect, it } from "vitest";
import { EXAMPLE_REPORT, exampleBreakEven, exampleCost } from "@/lib/example-report";
describe("fictional report calculation assumptions", () => {
  it("calculates costs using 1100 fixed and 38% variable costs", () => {
    expect(exampleCost(1800)).toBe(1784);
    expect(exampleCost(3050)).toBe(2259);
  });
  it("breaks even at fixed costs divided by one minus variable rate", () => {
    const sales = exampleBreakEven();
    expect(sales).toBeCloseTo(1774.193548);
    expect(exampleCost(sales)).toBeCloseTo(sales);
  });
  it("uses the stated analysis date", () => { expect(EXAMPLE_REPORT.asOf).toBe("2026-11-28"); });
});