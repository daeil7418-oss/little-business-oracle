# Tasks

## 화면 맥락 정리
- [x] 관리 화면의 불필요한 AI·업로드 버튼과 운영자 계정·상태 문구 정리.
- [x] 신청 목록은 접수 처리, 운영 현황은 실제 상태·약속 요약으로 구분.
- [x] 간편상담 희망 일정 입력과 중복 창업 상담 메뉴 제거; 기존 기록·상담 방식 보존.
- [x] 48개 테스트 통과; 로그인 운영자 목록·현황 실제 7개 업체·상세 연결·캘린더, 모바일 신청 버튼 활성화 확인. 브라우저 오류 없음.

## 고객·관리자 불일치 정상화
- [x] 고객 유형 4종, 상담 목적, 전문 분석 분야 및 공식 연락처를 통일하고 기존 입력을 보존.
- [x] 진단 상담을 기존 신청·분석·일정·결과 조회에 연결하고 상태 기준을 통일.
- [x] 희망 일정과 확정 약속을 구분하고, 추가 두 분야의 의견 입력과 회원 체크리스트 담당자 메모 관리를 연결.
- [x] 실제 간편·진단 신청→관리자 확인→약속 저장→고객 조회·자료 업로드, 추가 두 분야 의견 저장·재조회 및 PC/모바일 검증. 전체 162개 통과·기존 통합 12개 제외; 임시 신청과 파일 제거.

## 상담 일정 간소화 및 마감 알림
- [x] 선택 자료 마감과 통합 피드백·상담 약속, 10분 단위 입력 및 기존 일정 보존.
- [x] 관리자 대시보드·캘린더에서 전체 업체 5·3·1일 전 화면 알림, 경과 빨강 및 캘린더 색상.
- [x] 154개 테스트 통과(기존 통합 12개 제외), 운영자 시연 업체 저장·재조회·네 색상·대시보드·모바일 검증 후 원래 일정 복원.

## 메뉴·업체 AI 분석·운영 일정
- [x] 고객 메뉴에 컨설팅 신청·강의 신청·사장님 AI 비서를 복원하고 운영자 AI 입구를 업체 분석으로 분리.
- [x] 선택 업체의 서버 계산 요약 기반 AI 초안·질문과 검토 후 기존 보고서 반영.
- [x] 자료 마감·피드백 약속·상담 일정의 운영자 캘린더와 검증된 신청 조회 표시.
- [ ] 접수 문자 알림 연결 (문자로 선택됨; Twilio 연결이 거절되어 실제 발송 보류, 발송 서비스 연결 및 승인된 발신번호 필요).
- [x] 운영자 실제 신청·약속 저장·재조회·AI 의견 저장·리포트 확정·브리핑 표시, 고객/게스트 경계 및 PC/태블릿/모바일 검증. 144 tests passed, 12 existing integration tests skipped; 임시 검증 신청 제거.

## Readability and customer consent
- [x] Align shared reading and control line spacing without changing page structures.
- [x] Remove representative wording and add separate required privacy / optional Kakao marketing consent with private saved records.
- [x] Add a branded /contact enquiry link and honest channel-not-created notice.
- [ ] Connect the actual external Kakao channel (blocked on operator channel creation and channel URL).
- [x] Verify consent persistence, existing applications and desktop/mobile presentation (135 tests passed; public submission and status readback; no overflow across 22 views at three sizes).

## Institution guest demonstration
- [x] Add a separate public guest workspace with synthetic applications, diagnoses and client analysis; preserve production data privately as confirmed by the operator.
- [x] Add guest entry links and browser-only workflow, report exports, printing and revised PDF attachment.
- [x] Verify guest isolation, desktop/mobile, downloads and protected administrator access (no private-data requests from guest routes; 129 tests passed, 12 existing integration tests skipped).

## Price wording and editable reports
- [x] Remove customer-facing initial-proposal/unconfirmed wording without changing prices or silently enabling payments.
- [x] Add Word-editable report download and PDF printing to existing private client reports.
- [x] Store uploaded revised PDFs per client privately; verify download, edit-format contents, upload/readback and access.

## Second service readiness improvements
- [x] Apply the confirmed public contact and one-year post-consultation retention wording.
- [x] Add editable price proposals, brand/FAQ/terms navigation, audience questions and report assumptions.
- [x] Repair branded result lookup and connect diagnosis submissions to application numbers.
- [x] Make both checklist audiences usable with checks, private member saving, browser-only guest saving and printing.
- [x] Verify all four eight-step diagnosis paths, summaries, application persistence and status lookup.
- [x] Clarify consultation durations, deliverables, honest introduction and example calculations.
- [x] Publish privacy guidance with confirmed retention/contact; flag unsettled policies honestly.
- [x] Verify PC/mobile, operator readback/status/price saving, public/member access restrictions and PDF generation; remove test entries and temporary role.
- [ ] Finalize legal operating policy: blocked on operator decisions for destruction/backups, formal privacy officer, business details, VAT and cancellation/refund terms.

## Six-section service page and contextual images
- [x] Reorder the homepage into six sections without replacing the brand or application flow.
- [x] Show proposed, unconfirmed service prices and consent-before-paid guidance.
- [x] Add relevant imagery to public guidance pages; verify desktop/mobile and existing application flow; remove the test application.

## Pre-publication final check
- [x] Connect the supplied startup, profit and tailored-analysis photos independently and remove placeholder captions.
- [x] Resolve product loading/errors and clarify six service steps versus eight diagnosis steps and confirmed free/paid scope.
- [x] Verify consultation persistence and full desktop/mobile page, links and images; remove the test submission.

## Homepage targeted improvements
- [x] Preserve the current brand/layout and update hero copy and separate both customer groups.
- [x] Add three independent benefit image placeholders, HTML comparison, genuine-review section and closing CTA.
- [x] Enable operator-managed consented real reviews without fabricated seed data.
- [x] Verify desktop/mobile, consultation links and review publication/access end to end; remove all temporary verification entries.

- [x] Renew the public homepage with brand navigation, services, honest analysis summary, greeting, and a simple consultation form.
- [x] Apply the navy/white senior-friendly visual system to existing screens without changing access or analysis logic.
- [x] Verify consultation saving, operator and applicant readback, navigation, desktop/mobile layouts, and existing regression tests.

- [x] Apply the selected alley-lantern logo, branded login page and matching favicon; verify existing member form and mobile layout.

- [x] Build Korean business dashboard and analysis views.
- [x] Add Excel/CSV import and tested business calculations.
- [x] Connect AI business/startup consultation.
- [x] Verify desktop, mobile, import, and consultation.
- [x] Persist uploaded sales privately per signed-in account.
- [x] Restore latest saved analysis after refresh with login and error states.
- [x] Verify authenticated upload, refresh, and ownership isolation.
- [x] Add category comparisons for revenue, inventory, costs, and gross margin.
- [x] Add monthly and quarterly sales/inventory trend charts.
- [x] Save AI startup consultations and show readable dashboard history.
- [x] Store inventory privately per member and test cross-account isolation.
- [x] Link inventory unit costs to sales and show margin trends.
- [x] Verify category and monthly charts with an Excel upload (generated fixture; no actual sales workbook supplied).
- [ ] Prepare email domain and daily morning schedule (blocked pending sender domain).
- [x] Demonstrate startup consultation with follow-up questions.
- [x] Finish only the requested scope; do not add further features.

- [x] Simplify email login, signup, and password recovery into a dedicated page and verify navigation.
- [x] Add Seongnam weather card at top of dashboard from data.go.kr forecast API.
- [x] Add a K-Startup support-program screen with saved eligibility conditions and five evidence-based recommendations.
- [x] Verify condition persistence, recommendation evidence, live announcements, and desktop/mobile interactions end to end.
- [x] Apply the verified support-program scope only, with no additional feature work.
- [x] Make the AI assistant the first screen while retaining a dashboard route.
- [x] Generate and privately cache one daily briefing per member; regenerate only on demand.
- [x] Ground briefing and chat in aggregate business data plus current weather and support notices.
- [x] Add three quick questions and verify authenticated generation, persistence, regeneration, and mobile layout.
- [x] Polish the startup consultation screen with realistic questions and visible AI answers, using the same clear presentation approach as support programs.
- [x] Automatically refresh accepting support announcements daily and when returning to the screen.
- [x] Show uploaded-sales cost, margin, and monthly/quarterly margin trends directly on the dashboard without estimating missing costs.
- [x] Finish and verify only the currently requested scope; add no further features.
- [x] Add a dashboard sales Excel button and drag-and-drop upload that recalculates cost and margin.
- [x] Add a daily-briefing button that moves directly to a blank follow-up question input.
- [x] Make briefing industry, region, business age, and annual revenue editable, saved, and reflected in weather and AI reports.
- [x] Verify Busan restaurant sales, margin trends, and briefing with an explicit validation workbook.
- [x] Add Excel sales backup download and verify re-upload and refresh retain all rows and calculations.
- [x] Package today's briefing PDF and sales Excel into one verified ZIP download for sharing.
- [x] Verify a realistic startup answer and redact founder names, phone numbers, and email addresses before display or storage.
- [x] Automatically recommend only announcements with confirmed region and industry matches after profile changes; verify Busan restaurant filtering.
- [x] Change consulting application status to "리포트 준비 완료" and preserve existing rows safely.
- [x] Add editable per-area analysis opinions and one consultant comment, privately per client.
- [x] Add analysis confirmation and reuse existing PDF/Excel export for confirmed client reports.
- [x] Verify client list/detail, selected-area-only editing, confirmation, downloads, and operator-only access.
- [x] Rename the applications menu to "컨설팅 신청 관리" and remove the "컨설팅 준비" menu item.
- [x] Add consulting application numbers and pending/approve/request/receive/analyze/report/reject workflow.
- [x] Add applicant result lookup with application number and phone last four digits, plus verified material upload.
- [x] Restrict analysis client lists to material-received applications and verify the full operator/applicant flow.
- [x] Reuse dashboard panels for selected consulting clients, show missing-data requests, and verify list-to-dashboard-to-analysis navigation with operator-only access.
- [x] Show per-area detailed analysis content for the six consulting areas and carry the selection through steps 2-3 and the completion screen, with no phone application text on the consulting form.

## 더 위드 MVP (기획서)
- [x] 메인·서비스 소개·창업 진단·결과·상담 신청·분석 예시·체크리스트·관리자(고객/상담/상품)
- [x] 실서비스 점검 (관리자 화면 실제 조회는 운영자 로그인으로 확인 필요): 진단 이동, 단계 진행, 이전 단계 입력 유지, 요약 정확성, 저장, 관리자 확인, 권한 분리, PC/모바일, 버튼 연결, 입력 오류 안내
