import {
  dailyFcstBase,
  ncstBase,
  summarize,
  ultraFcstBase,
  type WeatherItem,
  type WeatherSummary,
} from "./weather";

const SERVICE = "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0";

async function call(
  op: string,
  key: string,
  params: Record<string, string>,
  rows: number,
  nx: string,
  ny: string,
): Promise<WeatherItem[]> {
  const qs = new URLSearchParams({
    serviceKey: key,
    pageNo: "1",
    numOfRows: String(rows),
    dataType: "JSON",
    nx,
    ny,
    ...params,
  });
  const res = await fetch(`${SERVICE}/${op}?${qs}`, {
    headers: { Accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`${op} HTTP ${res.status}`);
  const text = await res.text();
  let json: {
    response?: {
      header?: { resultCode?: string; resultMsg?: string };
      body?: { items?: { item?: WeatherItem[] } };
    };
  };
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`${op} 응답이 JSON이 아닙니다`);
  }
  const code = json.response?.header?.resultCode;
  if (code !== "00") throw new Error(`${op} 오류: ${json.response?.header?.resultMsg ?? code}`);
  return json.response?.body?.items?.item ?? [];
}

export async function fetchWeatherSummary(options: {
  key: string;
  region: string;
  nx: string;
  ny: string;
  now?: Date;
}): Promise<WeatherSummary> {
  const { key, region, nx, ny } = options;
  const now = options.now ?? new Date();
  const daily = dailyFcstBase(now);
  const [ncst, ultra, fcst] = await Promise.all([
    call("getUltraSrtNcst", key, ncstBase(now), 10, nx, ny),
    call("getUltraSrtFcst", key, ultraFcstBase(now), 60, nx, ny),
    call(
      "getVilageFcst",
      key,
      { base_date: daily.base_date, base_time: daily.base_time },
      400,
      nx,
      ny,
    ),
  ]);
  return summarize(region, ncst, ultra, fcst, daily.today);
}
