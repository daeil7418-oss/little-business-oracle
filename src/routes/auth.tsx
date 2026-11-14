import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Store } from "lucide-react";
import { MemberAuth } from "@/components/member-auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "사장님 AI | 로그인·회원가입" },
      { name: "description", content: "이메일로 로그인하거나 가입하고 비밀번호를 찾으세요." },
      { property: "og:title", content: "사장님 AI | 로그인·회원가입" },
      { property: "og:description", content: "이메일 계정 로그인, 회원가입과 비밀번호 찾기." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  return (
    <main className="auth-page">
      <div className="member-page-content">
        <div className="flex items-center gap-3 mb-10 text-primary">
          <Store size={28} aria-hidden="true" />
          <span className="text-2xl font-bold">사장님 AI</span>
        </div>
        <MemberAuth />
        <Button variant="link" className="mt-6 px-0" asChild>
          <Link to="/"><ArrowLeft size={16} />대시보드로 돌아가기</Link>
        </Button>
      </div>
    </main>
  );
}