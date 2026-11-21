CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('consulting','lecture')),
  areas text[] NOT NULL DEFAULT '{}',
  lecture_title text,
  applicant_type text NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  industry text NOT NULL DEFAULT '',
  concern text NOT NULL DEFAULT '',
  preferred_date date,
  preferred_slot text,
  consent boolean NOT NULL DEFAULT false,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Operators read applications" ON public.applications FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));