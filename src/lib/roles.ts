/** Browser-safe role rules: which menus and first page each kind of member gets. */
export const OPERATOR_VIEWS = [
  "dashboard",
  "sales",
  "inventory",
  "profit",
  "operations",
  "applications",
  "consulting",
] as const;
export const PARTNER_VIEWS = [
  "assistant",
  "consultingApply",
  "applicationStatus",
  "lecturesApply",
  "support",
] as const;
export function visibleViews(isOperator: boolean): string[] {
  return isOperator ? [...OPERATOR_VIEWS, ...PARTNER_VIEWS] : [...PARTNER_VIEWS];
}
export function canOpenView(view: string, isOperator: boolean): boolean {
  return isOperator || !(OPERATOR_VIEWS as readonly string[]).includes(view);
}
export function homePath(isOperator: boolean): "/dashboard" | "/consulting-apply" {
  return isOperator ? "/dashboard" : "/consulting-apply";
}
