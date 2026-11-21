CREATE TABLE public.support_preferences (
  user_id UUID PRIMARY KEY,
  industry TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '경기',
  business_age TEXT NOT NULL DEFAULT '예비창업자',
  annual_revenue TEXT NOT NULL DEFAULT '',
  interests TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.support_preferences TO authenticated;
GRANT ALL ON public.support_preferences TO service_role;

ALTER TABLE public.support_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can read their own support preferences"
ON public.support_preferences FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Members can create their own support preferences"
ON public.support_preferences FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Members can update their own support preferences"
ON public.support_preferences FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Members can delete their own support preferences"
ON public.support_preferences FOR DELETE TO authenticated
USING (auth.uid() = user_id);