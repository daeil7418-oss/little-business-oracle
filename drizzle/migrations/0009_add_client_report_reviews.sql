ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS applications_status_check;
UPDATE public.applications SET status = '리포트 준비 완료' WHERE status = '리포트 발송';
ALTER TABLE public.applications ADD CONSTRAINT applications_status_check CHECK (status IN ('신청', '분석 중', '리포트 준비 완료'));

CREATE TABLE public.client_report_reviews (
  application_id uuid PRIMARY KEY REFERENCES public.applications(id) ON DELETE CASCADE,
  analysis_opinions jsonb NOT NULL DEFAULT '{}'::jsonb,
  consultant_comment text NOT NULL DEFAULT '',
  confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_report_reviews TO authenticated;
GRANT ALL ON public.client_report_reviews TO service_role;
ALTER TABLE public.client_report_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Operators can read client report reviews"
ON public.client_report_reviews FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Operators can create client report reviews"
ON public.client_report_reviews FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Operators can update client report reviews"
ON public.client_report_reviews FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Operators can delete client report reviews"
ON public.client_report_reviews FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));