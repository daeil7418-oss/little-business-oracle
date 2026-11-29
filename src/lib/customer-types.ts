/** One browser-safe customer classification shared by every intake and operator view. */
export const CUSTOMER_TYPES = ["예비창업자", "기존 자영업자", "재창업 준비자", "창업 방향을 고민 중인 사람"] as const;
export function customerTypeLabel(value: string): string {
  return value === "자영업자" ? "기존 자영업자" : value;
}