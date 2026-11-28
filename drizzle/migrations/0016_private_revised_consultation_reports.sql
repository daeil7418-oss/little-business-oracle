ALTER TABLE public.client_report_reviews ADD COLUMN revised_report jsonb;
ALTER TABLE public.startup_diagnostics ADD COLUMN revised_report jsonb;
COMMENT ON COLUMN public.client_report_reviews.revised_report IS 'Latest operator-uploaded revised PDF metadata; file kept in private application-files storage.';
COMMENT ON COLUMN public.startup_diagnostics.revised_report IS 'Latest operator-uploaded revised consultation PDF metadata; operator-only access.';