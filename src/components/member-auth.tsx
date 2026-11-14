import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useBusinessState } from "./business-state";
import { useQueryClient } from "@tanstack/react-query";
import "@lovable.dev/cloud-auth-js/styles.css";
export function MemberAuth() {
  const { user } = useBusinessState();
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
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setNotice("로그인되었습니다. 저장된 매출을 불러옵니다.");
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
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setError("로그인에 연결하지 못했습니다. 다시 시도해 주세요.");
      setBusy(false);
    }
  }
  if (user)
    return (
      <div className="notification-list">
        <p>내 계정으로 로그인되어 있습니다.</p>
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
      <p className="format-note">
        로그인하면 매출·재고와 상담 내용을 내 계정에 안전하게 저장합니다.
      </p>
      <div className="segmented mb-5">
        {(["login", "signup", "reset"] as const).map((m) => (
          <Button
            key={m}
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
              minLength={8}
              required
            />
          </>
        )}
        <Button type="submit" className="w-full mt-3" disabled={busy}>
          {mode === "signup" ? "가입하기" : mode === "reset" ? "재설정 메일 보내기" : "로그인"}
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
      <div className="auth-social">
        <Button
          variant="outline"
          className="google-auth"
          disabled={busy}
          onClick={() => social("google")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Google로 계속하기
        </Button>
        <Button className="lovable-auth-button" disabled={busy} onClick={() => social("lovable")}>
          Lovable로 계속하기
        </Button>
      </div>
    </div>
  );
}
