import { createServerFn } from "@tanstack/react-start";
import {
  normalizeAnnouncementPage,
  type StartupAnnouncement,
} from "./startup-announcements";

const SERVICE = "https://apis.data.go.kr/B552735/kisedKstartupService01";

export const getStartupAnnouncements = createServerFn({ method: "GET" }).handler(
  async (): Promise<{
    announcements: StartupAnnouncement[];
    total: number;
    error: string | null;
  }> => {
    const key = process.env["DATA_GO_KEY"];
    if (!key) {
      return {
        announcements: [],
        total: 0,
        error: "공공데이터 인증키가 등록되지 않았습니다.",
      };
    }
    try {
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
      const result = normalizeAnnouncementPage(payload);
      return { ...result, error: null };
    } catch (error) {
      console.error(
        "K-Startup announcements fetch failed",
        error instanceof Error ? error.message : "Unexpected error",
      );
      return {
        announcements: [],
        total: 0,
        error: "창업지원 공고를 잠시 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      };
    }
  },
);
