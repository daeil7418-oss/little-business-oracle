import type { Sale } from "./business";

export const SALES_BACKUP_HEADERS = [
  "날짜",
  "카테고리",
  "상품명",
  "수량",
  "매출",
  "거래건수",
  "매출원가",
  "상태",
  "단위",
] as const;

export function salesBackupRows(sales: Sale[]): Record<string, string | number>[] {
  return sales.map((sale) => ({
    날짜: sale.date,
    카테고리: sale.category ?? "미분류",
    상품명: sale.product,
    수량: sale.quantity,
    매출: sale.amount,
    거래건수: sale.transactions,
    매출원가: sale.cost ?? "",
    상태: sale.cancelled ? "취소" : "완료",
    단위: sale.unit ?? "개",
  }));
}
