ALTER TABLE public.service_price_proposals ADD COLUMN is_published boolean NOT NULL DEFAULT false;
UPDATE public.service_price_proposals SET is_published = true WHERE key IN ('basic', 'custom', 'comprehensive', 'ongoing');
DROP POLICY "public price reads" ON public.service_price_proposals;
CREATE POLICY "published prices are public" ON public.service_price_proposals FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "members read published prices and operators read drafts" ON public.service_price_proposals FOR SELECT TO authenticated USING (is_published = true OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
COMMENT ON COLUMN public.service_price_proposals.is_published IS 'Only explicitly published service price rows are visible to customers; new rows are private by default.';