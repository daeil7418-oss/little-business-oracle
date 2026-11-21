import { createFileRoute } from "@tanstack/react-router";
import { BusinessApp } from "@/components/business-app";

export const Route = createFileRoute("/lectures")({
  
  head: () => ({
    meta: [
      { title: "사장님 AI | 강의·컨설팅" },
      { name: "description", content: "강의·컨설팅 화면은 준비 중입니다." },
      { property: "og:title", content: "사장님 AI | 강의·컨설팅" },
      { property: "og:description", content: "강의·컨설팅 화면은 준비 중입니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BusinessApp view="lectures" />,
});
