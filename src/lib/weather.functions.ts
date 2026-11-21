import { createServerFn } from "@tanstack/react-start";
import { fetchWeatherSummary } from "./weather-service";
import type { WeatherSummary } from "./weather";

export const getWeather = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ weather: WeatherSummary | null; error: string | null }> => {
    const key = process.env["DATA_GO_KEY"];
    if (!key) return { weather: null, error: "날씨 인증키가 등록되지 않았습니다." };
    try {
      const weather = await fetchWeatherSummary({
        key,
        region: "경기도 성남시",
        nx: "63",
        ny: "124",
      });
      return { weather, error: null };
    } catch (error) {
      console.error(
        "weather fetch failed",
        error instanceof Error ? error.message : "Unexpected error",
      );
      return { weather: null, error: "날씨 정보를 잠시 불러오지 못했습니다." };
    }
  },
);
