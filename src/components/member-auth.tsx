import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import { useBusinessState } from "./business-context";
import { useQueryClient } from "@tanstack/react-query";

export function MemberAuth() {
  const { user } = useBusinessState();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  async function submit() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice("비밀번호 재설정 메일을 보냈습니다. 받은 편지함을 확인해 주세요.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setNotice(
          data.session
            ? "로그인되었습니다."
            : "가입 확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요.",
        );
        if (data.session) await navigate({ to: "/" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/" });
      }
    } catch {
      setError(
        mode === "login"
          ? "로그인하지 못했습니다. 이메일·비밀번호와 가입 확인 여부를 확인해 주세요."
          : "요청을 처리하지 못했습니다. 입력 정보와 잠시 후 다시 확인해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (user)
    return (
      <div className="notification-list">
        <h1 className="text-2xl font-semibold">내 계정</h1>
        <p className="break-all">{user.email}</p>
        <p className="text-xs text-muted-foreground">
          업로드한 매출·재고·상담 기록은 이 계정에서만 볼 수 있습니다.
        </p>
        <Button
          variant="outline"
          onClick={async () => {
            await cache.cancelQueries();
            cache.clear();
            const { error } = await supabase.auth.signOut();
            if (error) setError("로그아웃하지 못했습니다. 다시 시도해 주세요.");
            else await navigate({ to: "/auth", replace: true });
          }}
        >
          로그아웃
        </Button>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </div>
    );
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">
        {mode === "login" ? "로그인" : mode === "signup" ? "회원가입" : "비밀번호 찾기"}
      </h2>
      <div className="segmented mb-5">
        {(["login", "signup", "reset"] as const).map((m) => (
          <Button
            key={m}
            disabled={busy}
            variant="ghost"
            className={mode === m ? "selected" : ""}
            onClick={() => {
              setMode(m);
              setError("");
              setNotice("");
            }}
          >
            {m === "login" ? "로그인" : m === "signup" ? "회원가입" : "비밀번호 찾기"}
          </Button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="auth-label" htmlFor="member-email">
          이메일
        </label>
        <input
          className="auth-input"
          id="member-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {mode !== "reset" && (
          <>
            <label className="auth-label" htmlFor="member-password">
              비밀번호
            </label>
            <input
              className="auth-input"
              id="member-password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={mode === "signup" ? 8 : undefined}
              required
            />
          </>
        )}
        <Button type="submit" className="w-full mt-3" disabled={busy}>
          {busy ? "처리 중…" : mode === "signup" ? "가입하기" : mode === "reset" ? "재설정 메일 보내기" : "로그인"}
        </Button>
      </form>
      {notice && (
        <p role="status" className="form-success">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}

    </div>
  );
}
