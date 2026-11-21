CREATE TABLE public.daily_briefings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  briefing_date DATE NOT NULL,
  content TEXT NOT NULL,
  source_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT daily_briefings_member_date_unique UNIQUE (user_id, briefing_date)
);

GRANT SELECT, INSERT, UPDATE ON public.daily_briefings TO authenticated;
GRANT ALL ON public.daily_briefings TO service_role;

ALTER TABLE public.daily_briefings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can read their own daily briefings"
ON public.daily_briefings FOR SELECT TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Members can create their own daily briefings"
ON public.daily_briefings FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Members can replace their own daily briefings"
ON public.daily_briefings FOR UPDATE TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);
