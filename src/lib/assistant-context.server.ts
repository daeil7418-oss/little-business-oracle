import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { inventorySchema, saleSchema } from "./sales-storage";
import { buildBusinessSummary, buildTodayTasks } from "./assistant-summary";
import { fetchWeatherSummary } from "./weather-service";
import { fetchStartupAnnouncements } from "./startup-announcements-service";
import { preferenceSchema } from "./support-preferences.functions";
import { rankAnnouncements } from "./support-recommendations";
import { kstDateString } from "./startup-announcements";
import { resolveWeatherRegion } from "./weather-regions";

function previousDay(value: string): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/** Server-side, owner-scoped aggregate context. Raw uploads never leave this function. */
export async function buildAssistantContext(
  supabase: SupabaseClient<Database>,
  userId: string,
  dataGoKey: string | undefined,
) {
  const [salesResult, inventoryResult, preferencesResult] = await Promise.all([
    supabase
      .from("sales_uploads")
      .select("sales")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("inventory_uploads")
      .select("inventory")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("support_preferences")
      .select("industry,region,business_age,annual_revenue,interests")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  if (salesResult.error || inventoryResult.error || preferencesResult.error) {
    throw new Error("저장된 경영 요약을 준비하지 못했습니다.");
  }
  const sales = saleSchema.array().parse(salesResult.data?.sales ?? []);
  const inventory = inventorySchema.array().parse(inventoryResult.data?.inventory ?? []);
  const now = new Date();
  const today = kstDateString(now);
  const summary = buildBusinessSummary(sales, inventory, now);
  const savedPreferences = preferencesResult.data
    ? preferenceSchema.safeParse({
        industry: preferencesResult.data.industry,
        region: preferencesResult.data.region,
        businessAge: preferencesResult.data.business_age,
        annualRevenue: preferencesResult.data.annual_revenue,
        interests: preferencesResult.data.interests,
      })
    : null;
  const preferences = savedPreferences?.success ? savedPreferences.data : null;
  const key = dataGoKey;
  const weatherLocation = resolveWeatherRegion(preferences?.region ?? "");

  const weatherPromise =
    key && weatherLocation
      ? fetchWeatherSummary({
          key,
          region: weatherLocation.label,
          nx: weatherLocation.nx,
          ny: weatherLocation.ny,
        })
      : Promise.resolve(null);
  const announcementsPromise =
    key && preferences ? fetchStartupAnnouncements(key) : Promise.resolve(null);
  const [weatherResult, announcementsResult] = await Promise.allSettled([
    weatherPromise,
    announcementsPromise,
  ]);
  const weather = weatherResult.status === "fulfilled" ? weatherResult.value : null;
  if (weatherResult.status === "rejected") {
    console.error("Assistant weather unavailable", weatherResult.reason);
  }
  if (announcementsResult.status === "rejected") {
    console.error("Assistant support announcements unavailable", announcementsResult.reason);
  }
  const announcements =
    announcementsResult.status === "fulfilled"
      ? (announcementsResult.value?.announcements ?? [])
      : [];
  const yesterday = previousDay(today);
  const newSupport = preferences
    ? rankAnnouncements(announcements, preferences, now, { confirmedOnly: true })
        .filter((result) => {
          const start = result.announcement.startDate.slice(0, 10);
          return start >= yesterday && start <= today;
        })
        .map((result) => ({
          title: result.announcement.title,
          organization: result.announcement.organization,
          startDate: result.announcement.startDate,
          endDate: result.announcement.endDate,
          reason: result.reason,
          url: result.announcement.url,
        }))
    : [];

  return {
    ...summary,
    businessProfile: preferences ?? {
      industry: "기록 없음",
      region: "기록 없음",
      businessAge: "기록 없음",
      annualRevenue: "기록 없음",
    },
    tasks: buildTodayTasks(summary, newSupport.length),
    weather: weather
      ? {
          status: "오늘 수신",
          region: weather.region,
          today: {
            current: weather.current,
            sky: weather.sky,
            min: weather.min,
            max: weather.max,
          },
          tomorrow: weather.tomorrow,
        }
      : { status: "기록 없음", note: "오늘 날씨를 불러오지 못했습니다." },
    supportPrograms: preferences
      ? {
          status: announcementsResult.status === "fulfilled" ? "오늘 수신" : "기록 없음",
          conditions: preferences,
          newAnnouncements: newSupport,
          note: "오늘·어제 접수를 시작한 공고만 포함했습니다. 접수 기간과 지원 금액은 원문 확인이 필요합니다.",
        }
      : {
          status: "기록 없음",
          newAnnouncements: [],
          note: "저장된 지원사업 조건이 없어 맞춤 공고를 계산하지 않았습니다.",
        },
    holidays: { status: "기록 없음", note: "오늘 공휴일 정보는 수신하지 않았습니다." },
  };
}

export type AssistantContextData = Awaited<ReturnType<typeof buildAssistantContext>>;
