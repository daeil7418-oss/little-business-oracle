CREATE TABLE public.sales_uploads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 file_name text NOT NULL,
 sales jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT sales_array CHECK (jsonb_typeof(sales) = 'array')
);
GRANT SELECT, INSERT ON public.sales_uploads TO authenticated;
GRANT ALL ON public.sales_uploads TO service_role;
ALTER TABLE public.sales_uploads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read sales uploads" ON public.sales_uploads FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Owners insert sales uploads" ON public.sales_uploads FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE INDEX sales_uploads_owner_created ON public.sales_uploads (user_id, created_at DESC);