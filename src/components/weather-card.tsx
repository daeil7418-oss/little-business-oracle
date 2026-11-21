import { useQuery } from "@tanstack/react-query";
import { Cloud, CloudRain, CloudSnow, RefreshCw, Sun } from "lucide-react";
import { getWeather } from "@/lib/weather.functions";

function Icon({ sky, size = 18 }: { sky: string; size?: number }) {
  if (sky.includes("눈")) return <CloudSnow size={size} />;
  if (sky.includes("비") || sky.includes("소나기") || sky.includes("빗")) return <CloudRain size={size} />;
  if (sky === "맑음") return <Sun size={size} />;
  return <Cloud size={size} />;
}

export function WeatherCard() {
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["weather", "seongnam"],
    queryFn: () => getWeather(),
    staleTime: 10 * 60_000,
  });
  const w = data?.weather;
  return (
    <section className="panel weather-card" aria-label="오늘의 날씨">
      <div className="weather-main">
        <div>
          <div className="eyebrow">{w?.region ?? "경기도 성남시"}</div>
          {isLoading ? (
            <p className="weather-note">날씨를 불러오는 중…</p>
          ) : w ? (
            <div className="weather-now">
              <Icon sky={w.sky} size={34} />
              <strong>{w.current ?? "–"}°</strong>
              <span>{w.sky}</span>
            </div>
          ) : (
            <p className="weather-note">{data?.error ?? "날씨 정보 없음"}</p>
          )}
          {w && (
            <p className="weather-range">
              최저 {w.min ?? "–"}° · 최고 {w.max ?? "–"}°
            </p>
          )}
        </div>
        <button className="weather-refresh" onClick={() => refetch()} aria-label="날씨 새로고침" disabled={isFetching}>
          <RefreshCw size={15} />
        </button>
      </div>
      {w && w.hourly.length > 0 && (
        <ol className="weather-hours">
          {w.hourly.map((h) => (
            <li key={h.time}>
              <span>{h.time}</span>
              <Icon sky={h.sky} />
              <strong>{h.temp}°</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
