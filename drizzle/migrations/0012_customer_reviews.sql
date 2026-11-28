CREATE TABLE public.customer_reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 display_name text NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 50),
 content text NOT NULL CHECK (char_length(btrim(content)) BETWEEN 1 AND 2000),
 consent_confirmed boolean NOT NULL DEFAULT false,
 is_published boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT review_publication_consent CHECK (NOT is_published OR consent_confirmed)
);
GRANT SELECT ON public.customer_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_reviews TO authenticated;
GRANT ALL ON public.customer_reviews TO service_role;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY reviews_anon_read ON public.customer_reviews FOR SELECT TO anon USING (is_published AND consent_confirmed);
CREATE POLICY reviews_member_read ON public.customer_reviews FOR SELECT TO authenticated USING ((is_published AND consent_confirmed) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY reviews_operator_insert ON public.customer_reviews FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY reviews_operator_update ON public.customer_reviews FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY reviews_operator_delete ON public.customer_reviews FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX customer_reviews_public_order ON public.customer_reviews (is_published, created_at DESC);