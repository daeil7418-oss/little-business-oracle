/** Browser-safe rules for consulting client businesses. */
export const STATUSES = ["신청", "분석 중", "리포트 준비 완료"] as const;
export type Status = (typeof STATUSES)[number];
export const NO_DATA_MESSAGE = "자료가 없어요. 직접 올리면 분석이 시작돼요";
const AREA_TO_VIEW: Record<string, "sales" | "inventory" | "profit" | "operations"> = {
  "매출·상품 분석": "sales",
  "재고·발주 관리": "inventory",
  "수익성 분석": "profit",
  "고객·운영 관리": "operations",
};
export const ANALYSIS_VIEWS = ["sales", "inventory", "profit", "operations"] as const;
export type AnalysisView = (typeof ANALYSIS_VIEWS)[number];
export function displayName(r: { business_name?: string | null; name: string }): string {
  return r.business_name?.trim() || r.name;
}
/** Only the areas the client chose, in the fixed menu order. */
export function clientTabs(areas: string[]): { view: AnalysisView; label: string }[] {
  return Object.entries(AREA_TO_VIEW)
    .filter(([label]) => areas.includes(label))
    .map(([label, view]) => ({ view, label }));
}
