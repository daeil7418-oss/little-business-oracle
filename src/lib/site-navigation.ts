/** Public site menu order shared by the desktop and mobile header. */
export const PUBLIC_MENU = [
  { to: "/about", label: "왜 더 위드인가", children: [
    { to: "/analysis-example", label: "실전 분석 리포트 미리보기" },
    { to: "/faq", label: "자주 묻는 질문" },
  ] },
  { to: "/diagnosis", label: "내 가게 무료 진단", children: [
    { to: "/diagnosis", label: "창업 기초 진단" },
    { to: "/checklist", label: "실행 체크리스트" },
  ] },
  { to: "/services", label: "서비스·비용 안내", children: [
    { to: "/services", label: "핵심 서비스" },
    { to: "/pricing", label: "서비스 비용 안내" },
  ] },
  { to: "/consulting-apply", label: "컨설팅 신청", children: [
    { to: "/application-status", label: "신청 결과·약속 확인" },
  ] },
  { to: "/lectures-apply", label: "강의 신청", children: [] },
  { to: "/assistant", label: "사장님 AI 비서", children: [
    { to: "/startup", label: "창업·경영 상담" },
    { to: "/support", label: "지원사업 찾기" },
  ] },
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
