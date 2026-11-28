create table public.startup_diagnostics (
  id uuid primary key default gen_random_uuid(),
  answers jsonb not null default '{}'::jsonb,
  name text not null,
  phone text not null,
  email text,
  consult_method text not null,
  consult_region text not null default '',
  preferred_date date,
  preferred_time text,
  message text not null default '',
  consent boolean not null default false,
  status text not null default '신규 신청',
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.startup_diagnostics to authenticated;
grant all on public.startup_diagnostics to service_role;
alter table public.startup_diagnostics enable row level security;
create policy "operators read diagnostics" on public.startup_diagnostics for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "operators update diagnostics" on public.startup_diagnostics for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create index startup_diagnostics_created_idx on public.startup_diagnostics (created_at desc);

create table public.service_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  summary text not null default '',
  details text not null default '',
  price_label text not null default '상담 후 맞춤 견적 안내',
  sort_order int not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.service_products to anon;
grant select, insert, update, delete on public.service_products to authenticated;
grant all on public.service_products to service_role;
alter table public.service_products enable row level security;
create policy "read products" on public.service_products for select to anon, authenticated using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "operators insert products" on public.service_products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "operators update products" on public.service_products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "operators delete products" on public.service_products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
insert into public.service_products (name, summary, details, sort_order) values
 ('기본 상담형','지금 상황을 듣고 방향을 함께 잡아요','1회 전문가 상담 · 창업 기초 진단 내용 검토 · 다음 준비 순서 안내',1),
 ('분석형','아이템·상권·자금을 숫자로 따져봐요','상권 및 경쟁업체 분석 · 초기 투자비와 예상 수익 분석 · 분석 보고서',2),
 ('실행형','분석을 바탕으로 준비 계획을 세워요','사업계획 수립 · 실행 체크리스트 · 준비 일정 점검',3),
 ('동행형','계약과 개업 준비를 곁에서 함께해요','점포 계약 검토 · 인테리어·설비 준비 점검 · 개업 준비 동행',4),
 ('성장형','개업 후 매출과 비용을 꾸준히 관리해요','매출·비용 정기 점검 · 경영 개선 상담 · 선택형 지속 관리',5);

create table public.action_checklists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  done boolean not null default false,
  target_date date,
  status text not null default '준비 전',
  admin_note text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.action_checklists to authenticated;
grant all on public.action_checklists to service_role;
alter table public.action_checklists enable row level security;
create policy "own or operator read checklist" on public.action_checklists for select to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "own insert checklist" on public.action_checklists for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own or operator update checklist" on public.action_checklists for update to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin'))) with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "own delete checklist" on public.action_checklists for delete to authenticated using (user_id = (select auth.uid()));
create index action_checklists_user_idx on public.action_checklists (user_id, sort_order);