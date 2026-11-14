export type Sale = {
  date: string;
  product: string;
  quantity: number;
  amount: number;
  cost: number | null;
  transactions: number;
  cancelled: boolean;
};
export const demoSales: Sale[] = Array.from({ length: 14 }, (_, i) => ({
  date: `2026-11-${String(i + 1).padStart(2, "0")}`,
  product: ["아메리카노", "카페라떼", "바닐라 라떼", "크루아상"][i % 4] ?? "아메리카노",
  quantity: [96, 82, 105, 93, 118, 142, 129, 112, 104, 126, 138, 155, 172, 146][i] ?? 100,
  amount:
    [
      485000, 412000, 528000, 465000, 592000, 710000, 648000, 564000, 522000, 632000, 695000,
      778000, 865000, 734000,
    ][i] ?? 500000,
  cost:
    [
      165000, 141000, 178000, 158000, 200000, 241000, 220000, 191000, 177000, 215000, 236000,
      264000, 294000, 249000,
    ][i] ?? 170000,
  transactions: [74, 63, 80, 71, 90, 108, 98, 86, 79, 96, 106, 118, 131, 112][i] ?? 80,
  cancelled: false,
}));
export function metrics(sales: Sale[]) {
  const valid = sales.filter((s) => !s.cancelled);
  const revenue = valid.reduce((v, s) => v + s.amount, 0);
  const transactions = valid.reduce((v, s) => v + s.transactions, 0);
  const grossProfit =
    valid.length && valid.every((s) => s.cost !== null)
      ? revenue - valid.reduce((v, s) => v + (s.cost ?? 0), 0)
      : null;
  return {
    revenue,
    transactions,
    average: transactions ? revenue / transactions : 0,
    grossProfit,
    margin: grossProfit !== null && revenue ? (grossProfit / revenue) * 100 : null,
  };
}
export function depletion(stock: number, dailySales: number) {
  return dailySales > 0 ? stock / dailySales : null;
}
export function recommendedOrder(demand: number, safety: number, stock: number, incoming: number) {
  return Math.max(0, Math.ceil(demand + safety - stock - incoming));
}
export function normalizeRows(rows: Record<string, unknown>[]): Sale[] {
  const number = (v: unknown) => Number(String(v ?? "").replace(/[,₩원\s]/g, ""));
  return rows.map((r, i) => {
    const date = String(r["거래일"] ?? r["날짜"] ?? r["date"] ?? "");
    const rawAmount = r["총매출"] ?? r["판매금액"] ?? r["매출"] ?? r["amount"];
    const amount = number(rawAmount);
    const transactions = number(r["거래건수"] ?? r["거래 건수"] ?? r["transactions"] ?? 1);
    const quantity = number(r["판매수량"] ?? r["수량"] ?? r["quantity"] ?? 1);
    const rawCost = r["매출원가"] ?? r["cost"];
    const cost = rawCost === undefined || rawCost === "" ? null : number(rawCost);
    if (
      !/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(date) ||
      rawAmount === undefined ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      !Number.isFinite(transactions) ||
      transactions < 0 ||
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      (cost !== null && (!Number.isFinite(cost) || cost < 0))
    )
      throw new Error(
        `${i + 2}행의 날짜·금액·수량을 확인해 주세요. 날짜는 YYYY-MM-DD 형식이어야 합니다.`,
      );
    return {
      date: date.replaceAll("/", "-").slice(0, 10),
      product: String(r["상품명"] ?? r["product"] ?? "상품 데이터 없음"),
      amount,
      transactions,
      quantity,
      cost,
      cancelled: ["취소", "환불", "cancelled", "refunded"].includes(
        String(r["상태"] ?? r["status"] ?? ""),
      ),
    };
  });
}
export const won = (n: number) => Math.round(n).toLocaleString("ko-KR");
