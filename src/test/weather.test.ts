import { describe, expect, it } from "vitest";
import { ncstBase, ultraFcstBase, dailyFcstBase, skyLabel } from "@/lib/weather";

describe("weather base times (KST)", () => {
  it("uses previous hour before minute 40 for 실황", () => {
    expect(ncstBase(new Date("2026-11-21T01:30:00Z"))).toEqual({ base_date: "20261121", base_time: "0900" });
  });
  it("uses HH30 of previous hour before minute 45 for 초단기예보", () => {
    expect(ultraFcstBase(new Date("2026-11-21T01:44:00Z"))).toEqual({ base_date: "20261121", base_time: "0930" });
  });
  it("uses yesterday 23:00 for daily min/max", () => {
    expect(dailyFcstBase(new Date("2026-11-21T01:44:00Z"))).toEqual({ base_date: "20261120", base_time: "2300", today: "20261121" });
  });
  it("rain overrides sky", () => {
    expect(skyLabel("1", "1")).toBe("비");
    expect(skyLabel("4", "0")).toBe("흐림");
  });
});
