// Browser-safe helpers for KMA (기상청) short-term forecast data.
export type WeatherItem = { category: string; fcstDate?: string; fcstTime?: string; fcstValue?: string; obsrValue?: string };
export type HourlyTemp = { time: string; temp: number; sky: string };
export type WeatherSummary = {
  region: string;
  current: number | null;
  sky: string;
  min: number | null;
  max: number | null;
  hourly: HourlyTemp[];
  baseTime: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Convert any Date to KST parts. */
export function kst(date: Date) {
  const d = new Date(date.getTime() + 9 * 3600_000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), min: d.getUTCMinutes() };
}
const ymd = (p: { y: number; m: number; d: number }) => `${p.y}${pad(p.m)}${pad(p.d)}`;

/** 초단기실황: 매시 정시 자료, 40분 이후 제공. */
export function ncstBase(now: Date) {
  const t = now.getMinutes !== undefined ? now : new Date(now);
  const shifted = kst(t).min < 40 ? new Date(t.getTime() - 3600_000) : t;
  const p = kst(shifted);
  return { base_date: ymd(p), base_time: `${pad(p.h)}00` };
}
/** 초단기예보: 매시 30분 자료, 45분 이후 제공. */
export function ultraFcstBase(now: Date) {
  const shifted = kst(now).min < 45 ? new Date(now.getTime() - 3600_000) : now;
  const p = kst(shifted);
  return { base_date: ymd(p), base_time: `${pad(p.h)}30` };
}
/** 단기예보: 오늘 최저·최고를 모두 담는 전날 23시 발표분. */
export function dailyFcstBase(now: Date) {
  const p = kst(new Date(now.getTime() - 24 * 3600_000));
  return { base_date: ymd(p), base_time: "2300", today: ymd(kst(now)) };
}

export function skyLabel(sky?: string, pty?: string) {
  const rain: Record<string, string> = { "1": "비", "2": "비/눈", "3": "눈", "4": "소나기", "5": "빗방울", "6": "빗방울눈날림", "7": "눈날림" };
  if (pty && pty !== "0" && rain[pty]) return rain[pty];
  return ({ "1": "맑음", "3": "구름많음", "4": "흐림" } as Record<string, string>)[sky ?? ""] ?? "정보 없음";
}

export function summarize(region: string, ncst: WeatherItem[], ultra: WeatherItem[], daily: WeatherItem[], today: string): WeatherSummary {
  const obs = (c: string) => ncst.find((i) => i.category === c)?.obsrValue;
  const t1h = obs("T1H");
  const at = (items: WeatherItem[], c: string, key: string) =>
    items.find((i) => i.category === c && `${i.fcstDate}${i.fcstTime}` === key)?.fcstValue;
  const ultraKeys = [...new Set(ultra.filter((i) => i.category === "T1H").map((i) => `${i.fcstDate}${i.fcstTime}`))].sort();
  const hourly: HourlyTemp[] = ultraKeys.map((k) => ({
    time: `${k.slice(8, 10)}시`,
    temp: Number(at(ultra, "T1H", k)),
    sky: skyLabel(at(ultra, "SKY", k), at(ultra, "PTY", k)),
  }));
  const todayTemps = daily.filter((i) => i.fcstDate === today && i.category === "TMP").map((i) => Number(i.fcstValue));
  const tmn = daily.find((i) => i.fcstDate === today && i.category === "TMN")?.fcstValue;
  const tmx = daily.find((i) => i.fcstDate === today && i.category === "TMX")?.fcstValue;
  const firstSky = ultraKeys[0] ? at(ultra, "SKY", ultraKeys[0]) : undefined;
  return {
    region,
    current: t1h !== undefined ? Number(t1h) : null,
    sky: skyLabel(firstSky, obs("PTY")),
    min: tmn !== undefined ? Number(tmn) : todayTemps.length ? Math.min(...todayTemps) : null,
    max: tmx !== undefined ? Number(tmx) : todayTemps.length ? Math.max(...todayTemps) : null,
    hourly,
    baseTime: ncst[0] ? `${(ncst[0] as { baseTime?: string }).baseTime ?? ""}` : "",
  };
}
