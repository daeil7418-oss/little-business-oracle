# 운영자 화면과 신청자 화면 다시 나누기

## 메뉴 구성
| 메뉴 그룹 | 메뉴 | 운영자(daeil7418@gmail.com) | 신청자 |
|---|---|---|---|
| 내 사업 관리 | 경영 대시보드, 매출·상품 분석, 재고·발주 관리, 수익성 분석, 고객·운영 관리, 신청 관리, 컨설팅 준비 | 보임 | 안 보임 |
| 사장님의 든든한 파트너 | AI 비서 대화, 강의·컨설팅, 지원사업 | 보임 | 보임 |

- '운영자' 그룹은 없앱니다.
- '창업 상담' 화면은 그대로 둡니다(메뉴에는 없음, 주소로만 열림).

## 주소 직접 입력 막기
- 신청자가 '내 사업 관리'의 7개 화면 주소를 입력하면 '강의·컨설팅'으로 보냅니다.
- 로그인하지 않은 사람은 로그인 화면으로 보냅니다.
- 화면뿐 아니라 매출·재고 저장/불러오기, 브리핑 같은 내 사업 데이터 기능도 서버에서 운영자만 허용합니다.

## 첫 화면
- 운영자: 로그인하거나 첫 주소로 들어오면 '경영 대시보드'.
- 신청자와 처음 방문한 사람: '강의·컨설팅'.

## AI 비서 대화 (신청자)
- 신청자에게는 오늘의 브리핑, 브리핑 조건, 매출 ZIP 버튼을 보여주지 않습니다.
- 대화창과 빠른 질문은 그대로 두되, 매출·재고·브리핑 숫자를 AI에 보내지 않고 일반 경영·창업 질문 비서로 답합니다. 이 구분은 서버가 계정 권한을 확인해서 정합니다.
- 운영자의 AI 비서 대화는 지금과 똑같습니다.

## 바꾸지 않는 것
- 각 화면의 기능과 디자인.

## 확인
- 신청자 테스트 계정과 운영자 권한 테스트 계정으로 메뉴·주소 차단·첫 화면·AI 답변을 확인하고 표로 알려드립니다.

## Technical details
- business-app.tsx: merge adminNav into the "내 사업 관리" group rendered only when isAdmin; partner group = assistant, lectures, support.
- Shared `requireAdminRoute` beforeLoad (ssr:false, getUser + has_role rpc) on dashboard/sales/inventory/profit/operations/admin.* → redirect /lectures; index.tsx beforeLoad redirects to /dashboard or /lectures by role.
- Server: has_role check inside sales/inventory/preferences/daily-briefing server fns and in api.public.consultation (topic business data only for admin; applicants get general instructions, empty summary).
- BusinessProvider: skip member data queries when not admin.
- Test: role-based nav/route helper (admin sees 10 items, applicant 3) and consultation summary omitted for non-admin.
