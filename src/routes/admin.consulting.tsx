import { createFileRoute, redirect } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/admin/consulting")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (ok !== true) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "사장님 AI | 컨설팅 준비" },
      { name: "description", content: "컨설팅 준비 화면은 준비 중입니다." },
      { property: "og:title", content: "사장님 AI | 컨설팅 준비" },
      { property: "og:description", content: "컨설팅 준비 화면은 준비 중입니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="consulting" />,
});
