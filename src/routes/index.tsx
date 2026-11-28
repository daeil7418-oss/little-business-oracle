import consultationPhoto from "@/assets/business-consultation.jpg.asset.json";
import { createFileRoute } from "@tanstack/react-router";
import { Homepage } from "@/components/homepage";
import { serviceProductsQuery } from "@/lib/service-products-query";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(serviceProductsQuery),
  errorComponent: () => <p role="alert">홈페이지를 불러오지 못했습니다. 잠시 후 다시 방문해 주세요.</p>,
  notFoundComponent: () => <p>페이지를 찾을 수 없습니다.</p>,
  head: () => ({
    meta: [
      { title: "더 위드 : 사장님나침반 | 든든한 창업·경영 동반자" },
      {
        name: "description",
        content: "50대 이상 예비 창업자와 소상공인을 위한 비즈니스 분석 플랫폼. 상권·입지, 고정비·수익성, 가게 인수와 창업을 함께 점검하세요.",
      },
      { property: "og:title", content: "더 위드 : 사장님나침반 | 든든한 창업·경영 동반자" },
      { property: "og:description", content: "창업은 감으로 하지 말고, 경영은 혼자 고민하지 마세요. 창업 준비부터 매출·원가·수익 개선까지 함께 분석합니다." },
      { property: "og:image", content: consultationPhoto.url }, { name: "twitter:image", content: consultationPhoto.url },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Homepage,
});
