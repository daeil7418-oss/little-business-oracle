import { REGIONS } from "./support-recommendations";

export type BriefingRegion = (typeof REGIONS)[number];

type WeatherLocation = {
  label: string;
  nx: string;
  ny: string;
};

const REGION_WEATHER: Record<BriefingRegion, WeatherLocation> = {
  경기: { label: "경기(수원 기준)", nx: "60", ny: "121" },
  서울: { label: "서울", nx: "60", ny: "127" },
  인천: { label: "인천", nx: "55", ny: "124" },
  부산: { label: "부산", nx: "98", ny: "76" },
  대구: { label: "대구", nx: "89", ny: "90" },
  광주: { label: "광주", nx: "58", ny: "74" },
  대전: { label: "대전", nx: "67", ny: "100" },
  울산: { label: "울산", nx: "102", ny: "84" },
  세종: { label: "세종", nx: "66", ny: "103" },
  강원: { label: "강원(춘천 기준)", nx: "73", ny: "134" },
  충북: { label: "충북(청주 기준)", nx: "69", ny: "106" },
  충남: { label: "충남(홍성 기준)", nx: "68", ny: "100" },
  전북: { label: "전북(전주 기준)", nx: "63", ny: "89" },
  전남: { label: "전남(무안 기준)", nx: "52", ny: "71" },
  경북: { label: "경북(안동 기준)", nx: "91", ny: "106" },
  경남: { label: "경남(창원 기준)", nx: "90", ny: "77" },
  제주: { label: "제주", nx: "52", ny: "38" },
};

export function resolveWeatherRegion(region: string): WeatherLocation | null {
  return REGION_WEATHER[region as BriefingRegion] ?? null;
}
