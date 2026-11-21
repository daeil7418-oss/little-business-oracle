import {
  latestInventory,
  linkInventoryCosts,
  metrics,
  type InventoryRow,
  type Sale,
} from "./business";
import { kstDateString } from "./startup-announcements";

export type SalesPeriodSummary = {
  startDate: string;
  endDate: string;
  revenue: number;
  transactions: number;
  recordCount: number;
};

export type AssistantBusinessSummary = {
  business: {
    name: "새빛온케어";
    industry: "서비스업";
    region: "양평";
    products: string[];
    customers: string;
  };
  generatedDate: string;
  applicants: {
    status: "기록 없음";
    yesterday: null;
    thisWeek: null;
    lastWeek: null;
    note: string;
  };
  sales: {
    latestDate: string | null;
    storedRecordCount: number;
    yesterday: SalesPeriodSummary;
    thisWeek: SalesPeriodSummary;
    lastWeek: SalesPeriodSummary;
    thisMonth: SalesPeriodSummary;
    lastMonth: SalesPeriodSummary;
  };
  inventory: {
    itemCount: number;
    lowStockCount: number;
    lowStock: { name: string; stock: number; unit: string; daysRemaining: number }[];
  };
  rainyDaySales: {
    status: "기록 없음";
    note: string;
  };
};

function shiftDay(value: string, amount: number): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function period(sales: Sale[], startDate: string, endDate: string): SalesPeriodSummary {
  const rows = sales.filter((sale) => sale.date >= startDate && sale.date <= endDate);
  const result = metrics(rows);
  return {
    startDate,
    endDate,
    revenue: result.revenue,
    transactions: result.transactions,
    recordCount: rows.length,
  };
}

/** Build only aggregates and small operational alerts; never include ledger rows. */
export function buildBusinessSummary(
  originalSales: Sale[],
  inventoryRows: InventoryRow[],
  now: Date,
): AssistantBusinessSummary {
  const today = kstDateString(now);
  const day = new Date(`${today}T00:00:00.000Z`);
  const weekStart = shiftDay(today, -((day.getUTCDay() + 6) % 7));
  const lastWeekStart = shiftDay(weekStart, -7);
  const monthStart = `${today.slice(0, 7)}-01`;
  const lastMonthDate = new Date(`${monthStart}T00:00:00.000Z`);
  lastMonthDate.setUTCMonth(lastMonthDate.getUTCMonth() - 1);
  const lastMonthStart = lastMonthDate.toISOString().slice(0, 10);
  const lastMonthEnd = shiftDay(monthStart, -1);
  const sales = linkInventoryCosts(originalSales, inventoryRows);
  const inventory = latestInventory(inventoryRows);
  const lowStock = inventory
    .filter((item) => item.daily > 0 && item.stock / item.daily <= 3)
    .map((item) => ({
      name: item.name,
      stock: item.stock,
      unit: item.unit,
      daysRemaining: Number((item.stock / item.daily).toFixed(1)),
    }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  return {
    business: {
      name: "새빛온케어",
      industry: "서비스업",
      region: "양평",
      products: ["경영분석", "서비스", "홍보"],
      customers: "예비창업자와 디지털 도구 사용이 익숙하지 않은 자영업자",
    },
    generatedDate: today,
    applicants: {
      status: "기록 없음",
      yesterday: null,
      thisWeek: null,
      lastWeek: null,
      note: "신규신청자 자료가 연결되지 않아 어제·이번 주·지난주 인원을 비교할 수 없습니다. 0명으로 단정하지 마세요.",
    },
    sales: {
      latestDate:
        sales
          .map((sale) => sale.date)
          .sort()
          .at(-1) ?? null,
      storedRecordCount: sales.length,
      yesterday: period(sales, shiftDay(today, -1), shiftDay(today, -1)),
      thisWeek: period(sales, weekStart, today),
      lastWeek: period(sales, lastWeekStart, shiftDay(weekStart, -1)),
      thisMonth: period(sales, monthStart, today),
      lastMonth: period(sales, lastMonthStart, lastMonthEnd),
    },
    inventory: {
      itemCount: inventory.length,
      lowStockCount: lowStock.length,
      lowStock: lowStock.slice(0, 3),
    },
    rainyDaySales: {
      status: "기록 없음",
      note: "과거 강수 기록과 매출을 연결한 자료가 없어 비 온 날 매출을 계산할 수 없습니다.",
    },
  };
}

export function buildTodayTasks(
  summary: AssistantBusinessSummary,
  newSupportCount: number,
): { text: string; evidence: string }[] {
  const tasks: { text: string; evidence: string }[] = [];
  if (summary.sales.storedRecordCount === 0) {
    tasks.push(
      { text: "매출 자료 연결", evidence: "저장된 매출 0건" },
      { text: "신규신청자 자료 연결", evidence: "저장된 신청자 기록 0건" },
    );
  } else {
    if (summary.inventory.lowStockCount > 0) {
      tasks.push({
        text: "재고 부족 품목 점검",
        evidence: `3일 이내 소진 예상 ${summary.inventory.lowStockCount}개`,
      });
    }
    if (summary.sales.lastWeek.revenue > 0) {
      const change =
        ((summary.sales.thisWeek.revenue - summary.sales.lastWeek.revenue) /
          summary.sales.lastWeek.revenue) *
        100;
      tasks.push({
        text: "이번 주 매출 흐름 점검",
        evidence: `지난주 대비 ${change >= 0 ? "+" : ""}${change.toFixed(1)}%`,
      });
    }
    if (summary.sales.latestDate && summary.sales.latestDate < summary.generatedDate) {
      tasks.push({ text: "매출 기록 최신화", evidence: `최근 기록일 ${summary.sales.latestDate}` });
    }
  }
  tasks.push({
    text: "새 지원사업 자격 확인",
    evidence: `오늘·어제 시작 공고 ${newSupportCount}건`,
  });
  if (tasks.length < 2) {
    tasks.push({
      text: "이번 달 매출 기록 점검",
      evidence: `이번 달 저장 기록 ${summary.sales.thisMonth.recordCount}건`,
    });
  }
  return tasks.slice(0, 3);
}
