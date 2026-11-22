/** Browser-safe rules for consulting client businesses. */
export const STATUSES = [
  "승인 대기",
  "자료 요청",
  "자료 접수",
  "분석 중",
  "리포트 준비 완료",
  "거부",
] as const;
export type Status = (typeof STATUSES)[number];
export const ANALYSIS_STATUSES = [
  "자료 접수",
  "분석 중",
  "리포트 준비 완료",
] as const satisfies readonly Status[];
export const DEFAULT_MATERIAL_REQUEST = "승인되었습니다. 분석에 필요한 매출 자료를 올려 주세요.";
export const LOOKUP_ERROR = "신청 정보를 찾을 수 없어요. 다시 확인해 주세요";
export const STATUS_MESSAGES: Record<Status, string> = {
  "승인 대기": "신청이 접수되었습니다. 확인 후 안내드릴게요.",
  "자료 요청": DEFAULT_MATERIAL_REQUEST,
  "자료 접수": "자료를 받았습니다. 컨설팅 항목을 분석 중입니다.",
  "분석 중": "자료를 받았습니다. 컨설팅 항목을 분석 중입니다.",
  "리포트 준비 완료": "분석이 끝났습니다. 곧 결과를 전달해 드릴게요.",
  거부: "신청이 반려되었습니다.",
};
export function canReceiveMaterials(status: string): boolean {
  return status === "자료 요청";
}
export function canAnalyze(status: string): boolean {
  return (ANALYSIS_STATUSES as readonly string[]).includes(status);
}
export function normalizeApplicationNumber(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}
export function phoneLastFour(phone: string): string {
  return phone.replace(/\D/g, "").slice(-4);
}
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
