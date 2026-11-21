import { createServerFn } from "@tanstack/react-start";
import { fetchStartupAnnouncements } from "./startup-announcements-service";
import type { StartupAnnouncement } from "./startup-announcements";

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
      const result = await fetchStartupAnnouncements(key);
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
