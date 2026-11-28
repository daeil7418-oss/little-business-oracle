import { createFileRoute } from "@tanstack/react-router";
import { Homepage } from "@/components/homepage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 든든한 창업·경영 동반자" },
      {
        name: "description",
        content: "50대 이상 예비 창업자와 소상공인을 위한 비즈니스 분석 플랫폼. 상권·입지, 고정비·수익성, 가게 인수와 창업을 함께 점검하세요.",
      },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 든든한 창업·경영 동반자" },
      { property: "og:description", content: "막막한 인생 2막 창업, 데이터와 현장 경험으로 안전한 길을 안내합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Homepage,
});
