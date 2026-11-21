# 강의·컨설팅을 '컨설팅 신청'과 '강의 신청'으로 나누기

## 메뉴
- '사장님의 든든한 파트너' 순서: AI 비서 대화, 컨설팅 신청, 강의 신청, 지원사업
- 처음 들어온 사람과 신청자의 첫 화면은 '컨설팅 신청' (기존 '강의·컨설팅' 자리)
- 기존 '강의·컨설팅' 주소로 들어오면 '컨설팅 신청'으로 이동
- '내 사업 관리' 메뉴와 다른 화면은 그대로

## 컨설팅 신청 화면
1단계 - 고민 고르기
- 큰 제목 "어떤 부분이 가장 고민이세요?"
- 카드 4개, 누르면 체크 표시, 다시 누르면 해제 (여러 개 선택)
  - 매출·상품 분석: 어떤 상품이 잘 팔리고 안 팔리는지
  - 재고·발주 관리: 언제, 얼마나 주문해야 하는지
  - 수익성 분석: 실제로 얼마가 남는지
  - 고객·운영 관리: 단골을 늘리고 가게를 잘 운영하는 방법
- "2개 선택했어요" 처럼 선택 개수 표시, 1개 이상 골라야 '다음' 버튼 활성
2단계 - 나에 대해: 구분(예비창업자/자영업자), 이름, 연락처(필수), 업종
3단계 - 고민과 일정: 지금 가장 큰 고민 한 줄, 희망 날짜(달력) + 오전/오후/저녁, 개인정보 수집·이용 동의(체크해야 '신청하기' 가능)
- 단계 위에 고른 분야 모두 표시, '이전' 버튼 제공

## 강의 신청 화면
- 예시 강의 카드 2개 (나중에 바꾸실 수 있게 한곳에 모아 둠)
  - "처음 시작하는 스마트폰 가게 홍보" 
  - "장부 정리와 매출 엑셀 쉽게 쓰기"
- 각 카드에 '신청하기' 버튼 → 1단계: 이름, 연락처(필수), 구분 / 2단계: 개인정보 동의 후 신청

## 공통
- 완료 시 "신청이 완료되었습니다. 2일 안에 연락드릴게요"
- 각 화면 아래 '전화로 신청하기(010-0000-0000)' 버튼 (누르면 전화 걸기)
- 본문 16px 이상, 큰 버튼·입력칸, 기본 초록, 선택 체크·'신청하기' 등 강조만 따뜻한 주황
- 로그인 없이도 신청 가능 (처음 방문자도 첫 화면에서 바로 신청)

## 신청 관리 (운영자만)
- '준비 중' 화면을 신청 목록으로 교체: 신청일, 종류(컨설팅/강의), 선택 분야(여러 개 모두) 또는 강의 이름, 이름, 연락처, 구분, 업종, 고민, 희망 일정
- 최신순, 종류별 보기, 분야별 신청 건수 요약

## 확인
- 컨설팅(분야 2개)·강의 신청을 각각 넣어 보고 운영자 계정의 신청 관리에 보이는지, 신청자에게는 목록이 안 보이는지 확인 후 테스트 신청 삭제

## Technical details
- Routes: `consulting-apply.tsx` (/consulting-apply), `lectures-apply.tsx` (/lectures-apply); `lectures.tsx` redirects to /consulting-apply; roles.ts PARTNER_VIEWS = assistant, consultingApply, lecturesApply, support; homePath non-operator → /consulting-apply; update roles/routing tests.
- Table `public.applications` (id, kind 'consulting'|'lecture', areas text[], lecture_title, applicant_type, name, phone, industry, concern, preferred_date date, preferred_slot, consent bool, user_id nullable, created_at). GRANT ALL to service_role, SELECT to authenticated; RLS select only via has_role(auth.uid(),'admin'); no anon/insert policies.
- `applications.functions.ts`: public `submitApplication` (zod validation, length limits, consent must be true, redacts nothing) inserts with supabaseAdmin imported inside handler; `listApplications` with requireSupabaseAuth + assertOperator.
- Lecture examples in `src/lib/lectures.ts`; wizard step logic tested (next disabled with 0 areas, consent required).
- Owner email notification not wired (no verified domain).
