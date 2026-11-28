REVOKE EXECUTE ON FUNCTION public.grant_operator_role() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_operator_role() TO service_role;