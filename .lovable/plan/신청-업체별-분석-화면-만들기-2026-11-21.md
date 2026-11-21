# 신청 업체별 분석 화면 만들기

## 컨설팅 신청서 (2단계에 칸 하나만 추가)
- '업체명(가게 이름)' 칸과 큰 '이름으로 대신하기' 버튼
- 업체명을 적으면 업체명으로, '이름으로 대신하기'를 고르면 신청자 이름으로 업체 목록에 표시
- 메뉴와 다른 항목은 그대로

## 신청 관리 → 업체 목록
- 컨설팅 신청만 업체 목록으로: 업체명, 업종, 신청 분야(여러 개 모두), 신청일, 상태
- 상태: 신청 / 분석 중 / 리포트 발송 — 목록과 상세에서 바로 바꿀 수 있음
- 강의 신청은 목록 아래 '강의 신청' 칸에 따로 표시
- 업체를 누르면 업체 상세 화면으로 이동

## 업체 상세 화면
- 위쪽: 신청 정보(구분, 이름, 연락처, 업종, 고민, 희망 일정, 상태)와 올린 자료 목록(누르면 열림)
- 아래쪽: 신청한 분야만 탭으로 표시 (신청 안 한 분야는 숨김)
  - 매출·상품 분석 / 재고·발주 관리 / 수익성 분석 / 고객·운영 관리 — 지금 각 화면의 자동 계산을 그대로 사용
- 분석 자료가 없으면 "자료가 없어요. 직접 올리면 분석이 시작돼요"와 큰 '매출 엑셀 올리기', '재고 엑셀 올리기' 버튼 (대신 올리기)
- 신청 때 올린 엑셀·CSV는 '이 자료로 분석하기' 버튼 하나로 바로 분석 자료로 등록
- 업체마다 매출·재고 자료는 따로 저장

## 분석 화면 4개 맨 위 '업체 선택'
- 매출·상품 분석, 재고·발주 관리, 수익성 분석, 고객·운영 관리 맨 위에 '업체 선택' 목록
- '내 가게'(지금 자료)와 신청 업체들 중 고르면 그 업체 자료로 화면 전체가 바뀜
- 고른 업체는 다른 분석 화면으로 옮겨도 유지
- 경영 대시보드와 '사장님의 든든한 파트너' 메뉴는 그대로

## 보안
- 업체 목록·상세·업체 자료·첨부 파일은 운영자만 볼 수 있음 (화면과 서버 모두에서 확인)

## 확인
- 시험 업체를 신청 → 상세에서 엑셀 대신 올리기 → 신청한 분야 탭만 보이고 숫자가 계산되는지, 업체 선택으로 분석 화면이 바뀌는지, 다른 업체 자료와 섞이지 않는지 확인 → 시험 자료 삭제

## Technical details
- Migration: `applications` add `business_name text default ''`, `status text default '신청'` (check in 3 values), operator UPDATE policy + grant; new `client_sales_uploads` / `client_inventory_uploads` (application_id, file_name, jsonb, created_at), operator-only select/insert via has_role.
- Server fns (requireSupabaseAuth + assertOperator): getApplication, updateApplicationStatus, getClientData(applicationId) latest sales+inventory, saveClientSales/saveClientInventory, importAttachment(path) — downloads stored xlsx/csv with admin client, parses with existing normalizeRows/normalizeInventory logic.
- Route `src/routes/admin.applications.$id.tsx` (ssr:false, requireOperator).
- BusinessProvider: `clientId` state; when set, sales/inventoryRows come from client queries and saves target client tables; analysis views render a ClientPicker at top. Detail tabs reuse the same view sections by rendering BusinessApp sections under a provider override.
- Display-name rule (`businessName || name`) and visible-tabs rule (areas → views) as pure helpers with tests.
