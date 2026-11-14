export type Sale = {
  date: string;
  product: string;
  quantity: number;
  amount: number;
  cost: number | null;
  transactions: number;
  cancelled: boolean;
  category?: string | undefined;
  unit?: string | undefined;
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
  category: i % 4 === 3 ? "베이커리" : "음료",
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
      category: String(r["카테고리"] ?? r["category"] ?? "미분류"),
      unit: String(r["단위"] ?? r["unit"] ?? "개"),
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

export type InventoryRow = {
  date: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  daily: number;
  lead: number;
  safety: number;
  incoming: number;
  unitCost?: number | null | undefined;
};
export function normalizeInventory(rows: Record<string, unknown>[]): InventoryRow[] {
  return rows.map((r, i) => {
    const num = (v: unknown) => Number(String(v ?? 0).replace(/[,₩원\s]/g, ""));
    const rawCost = r["단위원가"] ?? r["매입단가"] ?? r["원가"] ?? r["unitCost"];
    const date = String(r["기준일"] ?? r["날짜"] ?? r["date"] ?? "")
      .replaceAll("/", "-")
      .slice(0, 10);
    const raw = r["현재재고"] ?? r["현재 재고"] ?? r["재고"] ?? r["stock"];
    const item = {
      date,
      name: String(r["상품명"] ?? r["name"] ?? ""),
      category: String(r["카테고리"] ?? r["category"] ?? "미분류"),
      stock: num(raw),
      unit: String(r["단위"] ?? r["unit"] ?? "개"),
      daily: num(r["일평균판매"] ?? r["daily"]),
      lead: num(r["입고소요일"] ?? r["lead"]),
      safety: num(r["안전재고"] ?? r["safety"]),
      incoming: num(r["입고예정"] ?? r["incoming"]),
      unitCost: rawCost === undefined || rawCost === "" || rawCost === null ? null : num(rawCost),
    };
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !item.name ||
      raw === undefined ||
      (item.unitCost !== null && (!Number.isFinite(item.unitCost) || item.unitCost < 0)) ||
      [item.stock, item.daily, item.lead, item.safety, item.incoming].some(
        (n) => !Number.isFinite(n) || n < 0,
      )
    )
      throw new Error(`${i + 2}행의 기준일·상품명·재고를 확인해 주세요.`);
    return item;
  });
}
export function latestInventory(rows: InventoryRow[]) {
  const map = new Map<string, InventoryRow>();
  rows.forEach((r) => {
    const key = JSON.stringify([r.name, r.category, r.unit]);
    const prev = map.get(key);
    if (!prev || r.date >= prev.date) map.set(key, r);
  });
  return [...map.values()];
}
export function linkInventoryCosts(sales: Sale[], inventory: InventoryRow[]): Sale[] {
  return sales.map((sale) => {
    if (sale.cost !== null) return sale;
    const candidates = inventory.filter(
      (row) =>
        row.name.trim() === sale.product.trim() &&
        row.category === (sale.category ?? "미분류") &&
        row.unit === (sale.unit ?? "개") &&
        row.date <= sale.date,
    );
    const latest = candidates.reduce<InventoryRow | undefined>(
      (prev, row) => (!prev || row.date >= prev.date ? row : prev),
      undefined,
    );
    if (latest?.unitCost === undefined || latest.unitCost === null) return sale;
    return { ...sale, cost: latest.unitCost * sale.quantity };
  });
}
export function categoryComparison(sales: Sale[], inventory: InventoryRow[]) {
  sales = linkInventoryCosts(sales, inventory);
  const stocks = latestInventory(inventory);
  const categories = [
    ...new Set([...sales.map((s) => s.category ?? "미분류"), ...stocks.map((r) => r.category)]),
  ];
  return categories.map((category) => {
    const rows = sales.filter((s) => (s.category ?? "미분류") === category);
    const m = metrics(rows);
    const valid = rows.filter((s) => !s.cancelled);
    const units = new Map<string, number>();
    stocks
      .filter((r) => r.category === category)
      .forEach((r) => units.set(r.unit, (units.get(r.unit) ?? 0) + r.stock));
    return {
      category,
      ...m,
      cost:
        valid.length && valid.every((s) => s.cost !== null)
          ? valid.reduce((n, s) => n + (s.cost ?? 0), 0)
          : null,
      inventory: [...units].map(([unit, stock]) => ({ unit, stock })),
    };
  });
}
export function trendData(sales: Sale[], inventory: InventoryRow[], grouping: "month" | "quarter") {
  sales = linkInventoryCosts(sales, inventory);
  const key = (date: string) =>
    grouping === "month"
      ? date.slice(0, 7)
      : `${date.slice(0, 4)}-Q${Math.ceil(Number(date.slice(5, 7)) / 3)}`;
  const periods = [
    ...new Set([...sales.map((s) => key(s.date)), ...inventory.map((r) => key(r.date))]),
  ].sort();
  const units = [...new Set(inventory.map((r) => r.unit))];
  return {
    units,
    rows: periods.map((period) => {
      const m = metrics(sales.filter((s) => key(s.date) === period));
      const snapshot = latestInventory(inventory.filter((r) => key(r.date) === period));
      return {
        period,
        revenue: m.revenue,
        grossProfit: m.grossProfit,
        margin: m.margin,
        ...Object.fromEntries(
          units.map((unit) => {
            const matching = snapshot.filter((r) => r.unit === unit);
            return [unit, matching.length ? matching.reduce((n, r) => n + r.stock, 0) : null];
          }),
        ),
      };
    }),
  };
}
