ALTER TABLE public.action_checklists ADD COLUMN audience text NOT NULL DEFAULT 'startup';
CREATE TABLE public.service_price_proposals (
 key text PRIMARY KEY, name text NOT NULL, amount integer NOT NULL CHECK (amount >= 0), monthly boolean NOT NULL DEFAULT false, starting_from boolean NOT NULL DEFAULT false, confirmed boolean NOT NULL DEFAULT false, scope text NOT NULL, deliverable text NOT NULL, tax_note text NOT NULL DEFAULT '부가세 포함 여부는 운영 정책 확인 후 견적에서 안내합니다.', sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.service_price_proposals TO anon, authenticated;
GRANT UPDATE ON public.service_price_proposals TO authenticated;
GRANT ALL ON public.service_price_proposals TO service_role;
ALTER TABLE public.service_price_proposals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public price reads" ON public.service_price_proposals FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "operators edit prices" ON public.service_price_proposals FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
INSERT INTO public.service_price_proposals (key,name,amount,monthly,starting_from,scope,deliverable,sort_order) VALUES
('basic','기본 상담',99000,false,false,'약 60분 심층 상담 · 주요 문제 검토 · 개선 및 실행 방향 제안','상담 결과 요약',1),
('custom','맞춤 분석',330000,false,true,'선택 항목 중심 · 상권·경쟁업체·창업 비용 또는 매출·손익 분석','선택 항목 분석 요약 보고서',2),
('comprehensive','종합 분석',550000,false,true,'주요 항목 종합 분석 · 투자비·운영비·매출·손익·위험 요소 검토','종합 보고서 및 실행 계획',3),
('ongoing','지속 관리 및 실행 지원',220000,true,true,'정기 상담 · 실행 계획·매출·비용 변화·재고·폐기량 점검','정기 점검 요약 및 개선 방향',4);