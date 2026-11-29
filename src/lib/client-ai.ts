import {
  latestInventory,
  linkInventoryCosts,
  metrics,
  trendData,
  type InventoryRow,
  type Sale,
} from "@/lib/business";
import { redactPersonalInfo } from "@/lib/privacy";

/** Server-computed aggregates only; never return ledger rows or contact details. */
export function buildClientAiSummary(
  application: { industry: string; concern: string; areas: string[]; name: string; phone: string },
  sales: Sale[],
  inventory: InventoryRow[],
) {
  const clean = (value: string) =>
    redactPersonalInfo(
      application.name ? value.split(application.name).join("[이름 비공개]") : value,
    ).slice(0, 1200);
  const linked = linkInventoryCosts(sales, inventory);
  const totals = metrics(linked);
  const dates = sales.map((row) => row.date).sort();
  const stock = latestInventory(inventory);
  const products = new Map<string, number>();
  for (const row of sales.filter((row) => !row.cancelled))
    products.set(clean(row.product), (products.get(clean(row.product)) ?? 0) + row.amount);
  return {
    industry: clean(application.industry) || "기록 없음",
    concern: clean(application.concern) || "기록 없음",
    areas: application.areas,
    sales: sales.length
      ? {
          start: dates[0],
          end: dates.at(-1),
          ...totals,
          note: "매출총이익은 임대료·인건비 등 영업비용 제외. 원가 불명확하면 null.",
        }
      : "기록 없음",
    monthly: trendData(linked, [], "month").rows.slice(-12),
    topProducts: [...products]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([product, revenue]) => ({ product, revenue })),
    inventory: stock.length
      ? {
          itemCount: stock.length,
          lowStockCount: stock.filter((row) => row.daily > 0 && row.stock / row.daily <= 3).length,
        }
      : "기록 없음",
    operatingCosts: "기록 없음",
    customerMessages: "기록 없음",
  };
}
