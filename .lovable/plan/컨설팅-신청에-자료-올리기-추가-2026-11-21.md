# 컨설팅 신청에 자료 올리기 추가

## 바뀌는 곳 ('컨설팅 신청' 3단계만)
- 개인정보 동의 위에 '자료 올리기' 칸
  - 큰 안내: "자료가 없어도 신청할 수 있어요. 상담 때 함께 정리해 드려요"
  - 파일을 끌어다 놓는 넓은 영역 + 큰 '파일 선택' 버튼
  - 올릴 수 있는 파일: 매출 엑셀(.xlsx, .xls, .csv), PDF, 사진(jpg, png, heic 등), 여러 개 가능
  - 고른 파일 목록(이름·크기)과 파일마다 큰 '빼기' 버튼
  - 한 파일 최대 20MB, 최대 10개. 맞지 않는 파일은 쉬운 말로 이유 안내
- 개인정보 동의 문구에 "올려 주신 매출 자료는 컨설팅 분석에만 사용합니다" 추가
- 자료는 선택 사항이라 없어도 '신청하기' 가능

## 저장과 보기
- 파일은 신청 정보와 함께 비공개 보관함에 저장, 운영자만 열람 가능
- '신청 관리' 목록의 해당 신청에 '첨부 자료' 칸을 추가해 파일 이름을 누르면 열림 (운영자만)
- 강의 신청과 다른 화면은 그대로

## 확인
- 엑셀·PDF·사진을 함께 올려 신청 → 저장 확인 → 신청자는 파일을 열 수 없는지 확인 → 시험 자료 삭제

## Technical details
- Private bucket `application-files` (20MB limit); storage.objects SELECT policy only for has_role(auth.uid(),'admin'); no anon policies.
- New column `applications.attachments jsonb default '[]'` (name, path, size, type).
- Flow: `createUploadUrls` public server fn validates count/size/extension, returns signed upload URLs (supabaseAdmin, path `pending/<uuid>/<file>`); browser uploads via `uploadToSignedUrl`; `submitApplication` accepts attachment paths, verifies they exist under that prefix, stores them.
- `getAttachmentUrl` server fn: requireSupabaseAuth + assertOperator → short signed download URL.
- Pure file rules (allowed extensions, size/count) in `src/lib/applications.ts` with tests.
