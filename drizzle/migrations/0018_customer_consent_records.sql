ALTER TABLE public.applications ADD COLUMN consent_record jsonb;
ALTER TABLE public.startup_diagnostics ADD COLUMN consent_record jsonb;
COMMENT ON COLUMN public.applications.consent_record IS 'Server-timestamped privacy and optional Kakao marketing consent; NULL for legacy applications. Existing operator-only RLS applies.';
COMMENT ON COLUMN public.startup_diagnostics.consent_record IS 'Server-timestamped privacy and optional Kakao marketing consent; NULL for legacy diagnoses. Existing operator-only RLS applies.';