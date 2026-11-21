import { describe, expect, it } from "vitest";
import { ncstBase, ultraFcstBase, dailyFcstBase, skyLabel, summarize } from "@/lib/weather";
import { resolveWeatherRegion } from "@/lib/weather-regions";
import { REGIONS } from "@/lib/support-recommendations";

describe("weather base times (KST)", () => {
  it("uses previous hour before minute 40 for 실황", () => {
    expect(ncstBase(new Date("2026-11-21T01:30:00Z"))).toEqual({
      base_date: "20261121",
      base_time: "0900",
    });
  });
  it("uses HH30 of previous hour before minute 45 for 초단기예보", () => {
    expect(ultraFcstBase(new Date("2026-11-21T01:44:00Z"))).toEqual({
      base_date: "20261121",
      base_time: "0930",
    });
  });
  it("uses yesterday 23:00 for daily min/max", () => {
    expect(dailyFcstBase(new Date("2026-11-21T01:44:00Z"))).toEqual({
      base_date: "20261120",
      base_time: "2300",
      today: "20261121",
    });
  });
  it("rain overrides sky", () => {
    expect(skyLabel("1", "1")).toBe("비");
    expect(skyLabel("4", "0")).toBe("흐림");
  });
  it("keeps tomorrow forecast separate from today", () => {
    const result = summarize(
      "경기도 양평군",
      [],
      [],
      [
        { category: "TMN", fcstDate: "20261122", fcstValue: "-2" },
        { category: "TMX", fcstDate: "20261122", fcstValue: "8" },
        { category: "SKY", fcstDate: "20261122", fcstTime: "1200", fcstValue: "1" },
      ],
      "20261121",
    );
    expect(result.tomorrow).toEqual({ min: -2, max: 8, sky: "맑음" });
  });
  it("uses the selected region instead of fixing the briefing to Yangpyeong", () => {
    expect(resolveWeatherRegion("서울")).toEqual({ label: "서울", nx: "60", ny: "127" });
    expect(resolveWeatherRegion("부산")).toEqual({ label: "부산", nx: "98", ny: "76" });
    expect(resolveWeatherRegion("양평")).toBeNull();
  });
  it("provides an explicit weather observation point for every selectable region", () => {
    for (const region of REGIONS) expect(resolveWeatherRegion(region)).not.toBeNull();
  });
});
