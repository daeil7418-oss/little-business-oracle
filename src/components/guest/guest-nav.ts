/** Temporary institution-demo menu, kept apart from operator menus so it can be removed after review. */
export const GUEST_MENU = [
  { to: "/guest", label: "시연 홈" },
  { to: "/guest/diagnostics", label: "가상 창업 진단 내역" },
  { to: "/guest/applications", label: "가상 컨설팅 신청 목록" },
] as const;
export const GUEST_ANALYSIS_MENU = [
  { to: "/guest/sales", label: "매출 분석" },
  { to: "/guest/inventory", label: "재고 관리" },
  { to: "/guest/profit", label: "수익성 분석" },
  { to: "/guest/operations", label: "운영 관리" },
] as const;
export const GUEST_ENTRY = { to: "/guest", label: "기관 심사용 시연" } as const;
