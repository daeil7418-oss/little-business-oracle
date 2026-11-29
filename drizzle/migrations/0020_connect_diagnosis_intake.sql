ALTER TABLE public.applications ADD COLUMN consultation_purpose text NOT NULL DEFAULT '', ADD COLUMN preferred_schedule_text text NOT NULL DEFAULT '', ADD COLUMN consult_method text NOT NULL DEFAULT '', ADD COLUMN diagnosis_id uuid UNIQUE REFERENCES public.startup_diagnostics(id);
CREATE OR REPLACE FUNCTION public.link_diagnosis_application() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.applications (kind, applicant_type, name, phone, industry, concern, preferred_date, preferred_slot, consent, consent_record, application_number, created_at, diagnosis_id, consult_method, preferred_schedule_text, status, rejection_reason)
  VALUES ('consulting', COALESCE(NEW.answers->>'customerType', '예비창업자'), NEW.name, NEW.phone, COALESCE(NEW.answers->>'industry', ''), NEW.message, NEW.preferred_date, NEW.preferred_time, NEW.consent, NEW.consent_record, NEW.application_number, NEW.created_at, NEW.id, NEW.consult_method, concat_ws(' ', NEW.preferred_date::text, NEW.preferred_time), CASE WHEN NEW.status IN ('추가 자료 요청','자료 요청') THEN '자료 요청' WHEN NEW.status IN ('분석 진행 중','분석 중') THEN '분석 중' WHEN NEW.status IN ('보고서 완료','리포트 준비 완료') THEN '리포트 준비 완료' WHEN NEW.status IN ('취소 또는 종료','거부') THEN '거부' ELSE '승인 대기' END, CASE WHEN NEW.status = '취소 또는 종료' THEN '기존 진단 신청이 취소 또는 종료되었습니다.' ELSE '' END);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.link_diagnosis_application() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER diagnosis_application_link AFTER INSERT ON public.startup_diagnostics FOR EACH ROW EXECUTE FUNCTION public.link_diagnosis_application();
INSERT INTO public.applications (kind, applicant_type, name, phone, industry, concern, preferred_date, preferred_slot, consent, consent_record, application_number, created_at, diagnosis_id, consult_method, preferred_schedule_text, status, rejection_reason)
SELECT 'consulting', COALESCE(d.answers->>'customerType', '예비창업자'), d.name, d.phone, COALESCE(d.answers->>'industry', ''), d.message, d.preferred_date, d.preferred_time, d.consent, d.consent_record, d.application_number, d.created_at, d.id, d.consult_method, concat_ws(' ', d.preferred_date::text, d.preferred_time), CASE WHEN d.status IN ('추가 자료 요청','자료 요청') THEN '자료 요청' WHEN d.status IN ('분석 진행 중','분석 중') THEN '분석 중' WHEN d.status IN ('보고서 완료','리포트 준비 완료') THEN '리포트 준비 완료' WHEN d.status IN ('취소 또는 종료','거부') THEN '거부' ELSE '승인 대기' END, CASE WHEN d.status = '취소 또는 종료' THEN '기존 진단 신청이 취소 또는 종료되었습니다.' ELSE '' END FROM public.startup_diagnostics d WHERE NOT EXISTS (SELECT 1 FROM public.applications a WHERE a.diagnosis_id = d.id);
CREATE OR REPLACE FUNCTION public.sync_diagnosis_workflow_status() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.diagnosis_id IS NOT NULL THEN
    UPDATE public.startup_diagnostics SET status = NEW.status, updated_at = now() WHERE id = NEW.diagnosis_id;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.sync_diagnosis_workflow_status() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER application_diagnosis_status AFTER UPDATE OF status ON public.applications FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status) EXECUTE FUNCTION public.sync_diagnosis_workflow_status();
COMMENT ON COLUMN public.startup_diagnostics.status IS 'Legacy diagnosis status; linked applications.status is the authoritative workflow status, synchronized on operator updates.';