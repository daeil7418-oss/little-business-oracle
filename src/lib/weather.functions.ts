import { createServerFn } from "@tanstack/react-start";
import { dailyFcstBase, ncstBase, summarize, ultraFcstBase, type WeatherItem, type WeatherSummary } from "./weather";

const SERVICE = "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0";
// 경기도 성남시 (기상청 격자 좌표)
const NX = "63";
const NY = "124";

async function call(op: string, key: string, params: Record<string, string>, rows: number): Promise<WeatherItem[]> {
  const qs = new URLSearchParams({ serviceKey: key, pageNo: "1", numOfRows: String(rows), dataType: "JSON", nx: NX, ny: NY, ...params });
  const res = await fetch(`${SERVICE}/${op}?${qs}`);
  const text = await res.text();
  let json: { response?: { header?: { resultCode?: string; resultMsg?: string }; body?: { items?: { item?: WeatherItem[] } } } };
  try { json = JSON.parse(text); } catch { throw new Error(`${op} 응답이 JSON이 아닙니다 (${res.status})`); }
  const code = json.response?.header?.resultCode;
  if (code !== "00") throw new Error(`${op} 오류: ${json.response?.header?.resultMsg ?? code}`);
  return json.response?.body?.items?.item ?? [];
}

export const getWeather = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ weather: WeatherSummary | null; error: string | null }> => {
    const key = process.env["DATA_GO_KEY"];
    if (!key) return { weather: null, error: "날씨 인증키가 등록되지 않았습니다." };
    const now = new Date();
    const daily = dailyFcstBase(now);
    try {
      const [ncst, ultra, fcst] = await Promise.all([
        call("getUltraSrtNcst", key, ncstBase(now), 10),
        call("getUltraSrtFcst", key, ultraFcstBase(now), 60),
        call("getVilageFcst", key, { base_date: daily.base_date, base_time: daily.base_time }, 400),
      ]);
      return { weather: summarize("경기도 성남시", ncst, ultra, fcst, daily.today), error: null };
    } catch (e) {
      console.error("weather fetch failed", e);
      return { weather: null, error: "날씨 정보를 잠시 불러오지 못했습니다." };
    }
  },
);
