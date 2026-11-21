export type StartupCustomerCalculation = {
  monthlyFixedCost: number;
  averageTicket: number;
  operatingDays: number;
  dailyCustomers: number;
  basis: "월 고정비만 충당하는 필요 고객 수이며 재료비 등 변동비와 세금은 제외";
};

function amount(question: string, label: "월 고정비" | "객단가"): number | null {
  const match = question.match(
    new RegExp(`${label}(?:가|는)?\\s*([0-9][0-9,.]*)\\s*(억|천|만)?\\s*원`),
  );
  if (!match?.[1]) return null;
  const value = Number(match[1].replaceAll(",", ""));
  const multiplier = match[2] === "억" ? 100_000_000 : match[2] === "만" ? 10_000 : 1_000;
  if (!match[2] && match[1].includes(",")) return value;
  const result = value * (match[2] ? multiplier : 1);
  return Number.isFinite(result) && result > 0 ? result : null;
}

export function calculateDailyStartupCustomers(
  question: string,
): StartupCustomerCalculation | null {
  const monthlyFixedCost = amount(question, "월 고정비");
  const averageTicket = amount(question, "객단가");
  const daysMatch = question.match(/(\d{1,2})\s*일(?:\s*영업|\s*기준)/);
  if (!monthlyFixedCost || !averageTicket || !daysMatch?.[1]) return null;
  const operatingDays = Number(daysMatch[1]);
  if (operatingDays < 1 || operatingDays > 31) return null;
  return {
    monthlyFixedCost,
    averageTicket,
    operatingDays,
    dailyCustomers: Math.ceil(monthlyFixedCost / averageTicket / operatingDays),
    basis: "월 고정비만 충당하는 필요 고객 수이며 재료비 등 변동비와 세금은 제외",
  };
}
