ALTER TABLE public.applications
  ADD COLUMN application_number text NOT NULL DEFAULT ('C-' || upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 10))) UNIQUE,
  ADD COLUMN material_request_message text NOT NULL DEFAULT '',
  ADD COLUMN rejection_reason text NOT NULL DEFAULT '';

ALTER TABLE public.applications ALTER COLUMN status SET DEFAULT '승인 대기';
ALTER TABLE public.applications DROP CONSTRAINT applications_status_check;
UPDATE public.applications SET status = '승인 대기' WHERE kind = 'consulting' AND status = '신청';
ALTER TABLE public.applications
  ADD CONSTRAINT applications_status_check CHECK (status IN ('신청', '승인 대기', '자료 요청', '자료 접수', '분석 중', '리포트 준비 완료', '거부'));

CREATE INDEX applications_application_number_idx ON public.applications(application_number);