import { describe, expect, it } from "vitest";
import {
  daysRemaining,
  formatAnnouncementDate,
  isAcceptingNow,
  normalizeAnnouncementPage,
  safeExternalUrl,
  type StartupAnnouncement,
} from "@/lib/startup-announcements";
import { DEFAULT_SUPPORT_PREFERENCES, rankAnnouncements } from "@/lib/support-recommendations";

const NOW = new Date("2026-11-21T02:22:00Z");

function announcement(overrides: Partial<StartupAnnouncement> = {}): StartupAnnouncement {
  return {
    id: "1",
    title: "경기 예비창업자 교육 지원",
    organization: "창업진흥원",
    region: "경기",
    field: "멘토링ㆍ컨설팅ㆍ교육",
    target: "일반인",
    businessAge: "예비창업자,1년미만,3년미만",
    businessPeriod: "창업교육",
    startDate: "20261101",
    endDate: "20261204",
    url: "https://www.k-startup.go.kr/program/1",
    recruiting: true,
    evidence: "경기 예비창업자 교육 지원",
    ...overrides,
  };
}

describe("K-Startup announcement normalization", () => {
  it("maps the documented response fields without inventing missing values", () => {
    const result = normalizeAnnouncementPage({
      totalCount: 1,
      data: [
        {
          pbanc_sn: 179839,
          biz_pbanc_nm: "2027년 상반기 경기도여성창업보육센터 입주기업 모집 공고",
          pbanc_ntrp_nm: "경기도일자리재단 남부사업본부장",
          supt_regin: "경기",
          supt_biz_clsfc: "시설ㆍ공간ㆍ보육",
          biz_enyy: "3년미만",
          pbanc_rcpt_bgng_dt: "20261118",
          pbanc_rcpt_end_dt: "20261204",
          rcrt_prgs_yn: "Y",
          detl_pg_url:
            "https://www.k-startup.go.kr/web/contents/bizpbanc-ongoing.do?schM=view&pbancSn=179839",
        },
      ],
    });
    expect(result.total).toBe(1);
    expect(result.announcements[0]).toMatchObject({
      id: "179839",
      region: "경기",
      startDate: "20261118",
      endDate: "20261204",
      recruiting: true,
    });
  });

  it("formats YYYYMMDD dates and calculates the Korean-calendar deadline", () => {
    expect(formatAnnouncementDate("20261204")).toBe("2026.12.04");
    expect(daysRemaining("20261204", NOW)).toBe(13);
    expect(daysRemaining("20261121", NOW)).toBe(0);
  });

  it("allows only HTTP links and upgrades host-only K-Startup links", () => {
    expect(safeExternalUrl("javascript:alert(1)")).toBe("");
    expect(safeExternalUrl("www.k-startup.go.kr/test")).toBe("https://www.k-startup.go.kr/test");
  });
});

describe("support recommendations", () => {
  it("accepts only programs whose documented receipt period includes today", () => {
    expect(isAcceptingNow(announcement(), NOW)).toBe(true);
    expect(isAcceptingNow(announcement({ endDate: "20261120" }), NOW)).toBe(false);
    expect(isAcceptingNow(announcement({ startDate: "20261122" }), NOW)).toBe(false);
    expect(isAcceptingNow(announcement({ recruiting: false }), NOW)).toBe(false);
  });

  it("excludes explicit region and business-age mismatches", () => {
    const result = rankAnnouncements(
      [
        announcement({ id: "other-region", region: "서울" }),
        announcement({ id: "other-age", businessAge: "1년미만" }),
        announcement({ id: "eligible" }),
      ],
      DEFAULT_SUPPORT_PREFERENCES,
      NOW,
    );
    expect(result.map((item) => item.announcement.id)).toEqual(["eligible"]);
  });

  it("accepts a three-year business for a notice allowing up to five years", () => {
    const result = rankAnnouncements(
      [announcement({ businessAge: "5년미만,7년미만" })],
      { ...DEFAULT_SUPPORT_PREFERENCES, businessAge: "3년미만" },
      NOW,
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.conditions.find((item) => item.key === "businessAge")?.status).toBe("match");
  });

  it("marks industry and revenue as unknown when the notice has no evidence", () => {
    const result = rankAnnouncements(
      [announcement()],
      {
        ...DEFAULT_SUPPORT_PREFERENCES,
        industry: "음식점업",
        annualRevenue: "1억원 미만",
        interests: ["자금"],
      },
      NOW,
    );
    expect(result[0]?.conditions).toMatchObject([
      { key: "region", status: "match" },
      { key: "businessAge", status: "match" },
      { key: "industry", status: "unknown" },
      { key: "annualRevenue", status: "unknown" },
      { key: "interest-자금", status: "unknown" },
    ]);
    expect(result[0]?.score).toBe(8);
  });

  it("shows only Busan food-service notices when confirmed matches are required", () => {
    const preferences = {
      ...DEFAULT_SUPPORT_PREFERENCES,
      region: "부산" as const,
      industry: "음식점업",
    };
    const result = rankAnnouncements(
      [
        announcement({ id: "busan-food", region: "부산", evidence: "부산 음식점·외식업 지원" }),
        announcement({ id: "seoul-food", region: "서울", evidence: "서울 음식점업 지원" }),
        announcement({ id: "busan-other", region: "부산", evidence: "부산 제조업 지원" }),
        announcement({ id: "national-food", region: "전국", evidence: "전국 외식업 지원" }),
      ],
      preferences,
      NOW,
      { confirmedOnly: true },
    );
    expect(result.map((item) => item.announcement.id)).toEqual(["busan-food"]);
  });

  it("ranks documented interest matches higher and returns at most five", () => {
    const rows = Array.from({ length: 7 }, (_, index) =>
      announcement({
        id: String(index + 1),
        evidence: index === 0 ? "예비창업자 마케팅 및 판로 지원" : "예비창업자 지원",
      }),
    );
    const result = rankAnnouncements(
      rows,
      { ...DEFAULT_SUPPORT_PREFERENCES, interests: ["판로", "마케팅"] },
      NOW,
    );
    expect(result).toHaveLength(5);
    expect(result[0]?.announcement.id).toBe("1");
    expect(result[0]?.score).toBe(14);
  });
});
