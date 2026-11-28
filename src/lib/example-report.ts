/** Fictional scenario, all financial amounts are in ten-thousand KRW. */
export const EXAMPLE_REPORT = { asOf: "2026-11-28", fixedCosts: 1100, variableCostRate: 0.38, initialInvestment: 9000 } as const;
export function exampleCost(sales: number): number { return EXAMPLE_REPORT.fixedCosts + sales * EXAMPLE_REPORT.variableCostRate; }
export function exampleBreakEven(): number { return EXAMPLE_REPORT.fixedCosts / (1 - EXAMPLE_REPORT.variableCostRate); }