/** One browser-safe customer classification shared by every intake and operator view. */
export const CUSTOMER_TYPES = ["예비창업자", "기존 자영업자", "재창업 준비자"] as const;
export function customerTypeLabel(value: string): string {
  if (value === "자영업자") return "기존 자영업자";
  return value === "창업 방향을 고민 중인 사람" ? "예비창업자" : value;
}