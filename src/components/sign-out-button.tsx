import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

/** Visible one-click sign-out used in customer and operator headers. */
export function SignOutButton({ className, onDone }: { className?: string; onDone?: () => void }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  return (
    <Button variant="outline" size="sm" className={className} disabled={busy} onClick={async () => {
      setBusy(true);
      const { error } = await supabase.auth.signOut();
      setBusy(false);
      if (error) { window.alert("로그아웃하지 못했습니다. 다시 시도해 주세요."); return; }
      onDone?.();
      navigate({ to: "/" });
    }}>
      <LogOut size={16} /> 로그아웃
    </Button>
  );
}

const SMS_BODY = "[더 위드 상담신청]\n이름:\n지역:\n업종:\n간단한 고민:";

/** Floating text-message intake: opens the phone's SMS app with a prefilled form. */
export function SmsIntakeButton() {
  return (
    <a className="sms-intake-fab" href={`sms:01062213324?body=${encodeURIComponent(SMS_BODY)}`} title="문자를 남겨 주시면 접수 순서대로 1~2일 안에 연락드립니다">
      ✉️ 문자로 간편 접수
    </a>
  );
}
