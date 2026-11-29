/** Public site menu order shared by the desktop and mobile header. */
export const PUBLIC_MENU = [
  { to: "/services", label: "서비스 안내", children: [
    { to: "/analysis-example", label: "실전 분석 예시" },
    { to: "/pricing", label: "가격 안내" },
  ] },
  { to: "/diagnosis", label: "창업 진단", children: [{ to: "/checklist", label: "실행 체크리스트" }] },
  { to: "/lectures-apply", label: "강의 신청", children: [] },
] as const;

export const MEMBER_MENU = [
  { to: "/startup", label: "창업·경영 상담" },
  { to: "/support", label: "지원사업 찾기" },
] as const;

export const FOOTER_LINKS = [
  { to: "/about", label: "더 위드 소개" },
  { to: "/faq", label: "자주 묻는 질문" },
  { to: "/contact", label: "문의" },
  { to: "/application-status", label: "신청 결과 확인" },
  { to: "/privacy", label: "개인정보 처리 안내" },
  { to: "/terms", label: "서비스 이용 약관" },
] as const;
