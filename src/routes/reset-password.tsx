import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 비밀번호 재설정" },
      { name: "description", content: "계정의 비밀번호를 안전하게 재설정하세요." },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 비밀번호 재설정" },
      { property: "og:description", content: "내 경영 데이터 계정의 비밀번호 재설정." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setReady(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);
  return (
    <main className="auth-page">
      <section className="modal">
        <h1 className="text-xl font-semibold mb-5">비밀번호 재설정</h1>
        {ready ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const { error } = await supabase.auth.updateUser({ password });
              setNotice(
                error
                  ? "비밀번호를 변경하지 못했습니다. 링크 유효기간을 확인해 주세요."
                  : "비밀번호가 변경되었습니다.",
              );
              setBusy(false);
            }}
          >
            <label className="auth-label" htmlFor="new-password">
              새 비밀번호
            </label>
            <input
              id="new-password"
              className="auth-input"
              type="password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" disabled={busy} className="w-full">
              비밀번호 변경
            </Button>
          </form>
        ) : (
          <p className="format-note">메일의 비밀번호 재설정 링크를 통해 접속해 주세요.</p>
        )}
        {notice && (
          <p role="status" className="format-note">
            {notice}
          </p>
        )}
        <Button variant="link" asChild>
          <Link to="/">경영 대시보드로 돌아가기</Link>
        </Button>
      </section>
    </main>
  );
}
