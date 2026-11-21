# 사장님 화면과 운영자 화면 나누기

## 사장님이 보게 될 것
- 메뉴: 경영 대시보드, 매출·상품 분석, 재고·발주 관리, 수익성 분석, 고객·운영 관리, AI 비서 대화, 지원사업, 강의·컨설팅
- '강의·컨설팅'은 새 메뉴로, 오늘은 제목과 '준비 중' 안내만 있는 화면입니다.
- 기존 화면과 기능은 그대로 둡니다.
- '창업 상담' 화면과 주소는 지금 그대로 둡니다. (요청하신 사장님 메뉴 목록에 없어서 메뉴에서만 빼되, 다음 단계에서 다시 정하겠습니다. 메뉴에 남기길 원하시면 말씀해 주세요.)

## 운영자(daeil7418@gmail.com)만 보게 될 것
- 사이드바에 '운영자' 그룹이 새로 생기고 그 안에 '신청 관리', '컨설팅 준비'가 들어갑니다.
- 두 화면 모두 제목과 '준비 중' 안내만 있습니다.
- 다른 계정에는 메뉴가 아예 보이지 않고, 주소를 직접 입력하면 첫 화면으로 돌려보냅니다. 로그인하지 않으면 로그인 화면으로 보냅니다.

## Technical details
- Migration: `app_role` enum, `public.user_roles` (RLS, select own row for authenticated), `has_role()` security definer; insert admin row for the user whose email is daeil7418@gmail.com (by lookup on auth.users at migration time; if the account doesn't exist yet, also add a signup trigger that grants admin only to that email).
- Server fn `getMyRoles` (requireSupabaseAuth) reading own roles via context.supabase; cached in BusinessProvider as `isAdmin`.
- Routes: `src/routes/_authenticated/route.tsx` (managed gate) + `_authenticated/admin/applications.tsx`, `_authenticated/admin/consulting.tsx` with `beforeLoad` checking admin via server fn → redirect to `/`. New public-shell route `/lectures` for 강의·컨설팅 placeholder.
- Nav in `business-app.tsx`: owner group array + admin group rendered only when `isAdmin`. Each new route gets its own head().
- Test: role check helper — admin email gets admin, other email does not; routing test that new paths match.
