import { normalizeAnnouncementPage, type StartupAnnouncement } from "./startup-announcements";

const SERVICE = "https://apis.data.go.kr/B552735/kisedKstartupService01";

export async function fetchStartupAnnouncements(
  key: string,
): Promise<{ announcements: StartupAnnouncement[]; total: number }> {
  const params = new URLSearchParams({
    ServiceKey: key,
    page: "1",
    perPage: "100",
    returnType: "json",
    Rcrt_prgs_yn: "Y",
  });
  const response = await fetch(`${SERVICE}/getAnnouncementInformation01?${params}`, {
    headers: { Accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`K-Startup HTTP ${response.status}`);
  const payload: unknown = await response.json();
  return normalizeAnnouncementPage(payload);
}
