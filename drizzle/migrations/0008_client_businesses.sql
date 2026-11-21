ALTER TABLE public.applications ADD COLUMN business_name text NOT NULL DEFAULT '';
ALTER TABLE public.applications ADD COLUMN status text NOT NULL DEFAULT '신청' CHECK (status IN ('신청','분석 중','리포트 발송'));
GRANT UPDATE ON public.applications TO authenticated;
CREATE POLICY "Operators update applications" ON public.applications FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.client_sales_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  sales jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.client_sales_uploads TO authenticated;
GRANT ALL ON public.client_sales_uploads TO service_role;
ALTER TABLE public.client_sales_uploads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Operators read client sales" ON public.client_sales_uploads FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Operators add client sales" ON public.client_sales_uploads FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.client_inventory_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  inventory jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.client_inventory_uploads TO authenticated;
GRANT ALL ON public.client_inventory_uploads TO service_role;
ALTER TABLE public.client_inventory_uploads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Operators read client inventory" ON public.client_inventory_uploads FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Operators add client inventory" ON public.client_inventory_uploads FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));