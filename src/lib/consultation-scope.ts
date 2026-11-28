/** Actual service charging boundaries, independent of presentation wording. */
export const CONSULTATION_SCOPE = {
  initialDirection: { paid: false },
  detailedAnalysis: { paid: true },
  report: { paid: true },
  onsiteAccompaniment: { paid: true },
} as const;