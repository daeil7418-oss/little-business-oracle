import { daysRemaining, isAcceptingNow, type StartupAnnouncement } from "./startup-announcements";

export const REGIONS = [
  "경기",
  "서울",
  "인천",
  "부산",
  "대구",
  "광주",
  "대전",
  "울산",
  "세종",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
] as const;
export const BUSINESS_AGES = [
  "예비창업자",
  "1년미만",
  "2년미만",
  "3년미만",
  "5년미만",
  "7년미만",
  "10년미만",
  "10년이상",
] as const;
export const ANNUAL_REVENUES = [
  "",
  "매출 없음",
  "1억원 미만",
  "1억~3억원",
  "3억~5억원",
  "5억~10억원",
  "10억원 이상",
] as const;
export const INTERESTS = ["판로", "마케팅", "자금", "교육"] as const;

export type Interest = (typeof INTERESTS)[number];
export type SupportPreferences = {
  industry: string;
  region: (typeof REGIONS)[number];
  businessAge: (typeof BUSINESS_AGES)[number];
  annualRevenue: (typeof ANNUAL_REVENUES)[number];
  interests: Interest[];
};

export const DEFAULT_SUPPORT_PREFERENCES: SupportPreferences = {
  industry: "",
  region: "경기",
  businessAge: "예비창업자",
  annualRevenue: "",
  interests: [],
};

type MatchStatus = "match" | "unknown" | "mismatch";
export type ConditionResult = {
  key: string;
  label: string;
  status: MatchStatus;
};
export type RankedAnnouncement = {
  announcement: StartupAnnouncement;
  score: number;
  reason: string;
  conditions: ConditionResult[];
  deadline: number | null;
};

const INTEREST_KEYWORDS: Record<Interest, string[]> = {
  판로: ["판로", "수출", "구매", "유통", "입점", "전시회", "박람회"],
  마케팅: ["마케팅", "홍보", "브랜딩", "광고", "sns"],
  자금: ["자금", "융자", "대출", "투자", "지원금", "보증", "사업화비"],
  교육: ["교육", "아카데미", "멘토링", "컨설팅", "강좌", "훈련"],
};

function compact(value: string): string {
  return value.replace(/\s+/g, "").toLocaleLowerCase("ko-KR");
}

function regionResult(item: StartupAnnouncement, preferences: SupportPreferences): ConditionResult {
  const label = preferences.region || "지역";
  if (!preferences.region || !item.region) return { key: "region", label, status: "unknown" };
  if (item.region.includes("전국") || item.region.includes(preferences.region)) {
    return { key: "region", label, status: "match" };
  }
  return { key: "region", label, status: "mismatch" };
}

function ageResult(item: StartupAnnouncement, preferences: SupportPreferences): ConditionResult {
  const label = preferences.businessAge || "업력";
  if (!preferences.businessAge || !item.businessAge) {
    return { key: "businessAge", label, status: "unknown" };
  }
  const allowed = compact(item.businessAge);
  if (preferences.businessAge === "예비창업자") {
    return {
      key: "businessAge",
      label,
      status: allowed.includes("예비창업자") ? "match" : "mismatch",
    };
  }
  if (preferences.businessAge === "10년이상") {
    return { key: "businessAge", label, status: "unknown" };
  }
  const selected = Number(preferences.businessAge.match(/\d+/)?.[0]);
  const thresholds = [...allowed.matchAll(/(\d+)년미만/g)].map((match) => Number(match[1]));
  if (!selected || !thresholds.length) return { key: "businessAge", label, status: "unknown" };
  return {
    key: "businessAge",
    label,
    status: thresholds.some((threshold) => threshold >= selected) ? "match" : "mismatch",
  };
}

function textCondition(
  key: string,
  label: string,
  selected: string,
  evidence: string,
): ConditionResult {
  if (!selected) return { key, label, status: "unknown" };
  return {
    key,
    label,
    status: compact(evidence).includes(compact(selected)) ? "match" : "unknown",
  };
}

function industryCondition(preferences: SupportPreferences, evidence: string): ConditionResult {
  const selected = preferences.industry;
  if (!selected) return { key: "industry", label: "업종", status: "unknown" };
  const normalized = compact(evidence);
  const foodService = /음식점|외식|식당|요식/.test(selected);
  const matched = foodService
    ? ["음식점", "외식", "식당", "요식"].some((keyword) => normalized.includes(keyword))
    : normalized.includes(compact(selected));
  return { key: "industry", label: selected, status: matched ? "match" : "unknown" };
}

function interestCondition(interest: Interest, evidence: string): ConditionResult {
  const normalized = compact(evidence);
  return {
    key: `interest-${interest}`,
    label: interest,
    status: INTEREST_KEYWORDS[interest].some((keyword) => normalized.includes(compact(keyword)))
      ? "match"
      : "unknown",
  };
}

function reasonFor(conditions: ConditionResult[]): string {
  const labels: Record<string, string> = {
    region: "지역 신청 가능",
    businessAge: "업력 조건 일치",
    industry: "업종 관련 근거",
    annualRevenue: "연 매출 조건 일치",
  };
  const matched = conditions
    .filter((condition) => condition.status === "match")
    .map((condition) =>
      condition.key.startsWith("interest-")
        ? `${condition.label} 분야 일치`
        : `${condition.label} ${labels[condition.key] ?? "조건 일치"}`,
    );
  return matched.length > 0
    ? `${matched.slice(0, 4).join(" · ")}를 공고에서 확인했어요.`
    : "공고에서 직접 확인되는 일치 조건이 없어 세부 자격 확인이 필요해요.";
}

export function rankAnnouncements(
  announcements: StartupAnnouncement[],
  preferences: SupportPreferences,
  now: Date,
  options: { confirmedOnly?: boolean } = {},
): RankedAnnouncement[] {
  return announcements
    .filter((item) => isAcceptingNow(item, now))
    .map((announcement) => {
      const conditions = [
        regionResult(announcement, preferences),
        ageResult(announcement, preferences),
        industryCondition(preferences, announcement.evidence),
        textCondition(
          "annualRevenue",
          preferences.annualRevenue || "연 매출",
          preferences.annualRevenue,
          announcement.evidence,
        ),
        ...preferences.interests.map((interest) =>
          interestCondition(interest, announcement.evidence),
        ),
      ];
      const score = conditions.reduce(
        (total, condition) =>
          total +
          (condition.status === "match"
            ? condition.key === "region" || condition.key === "businessAge"
              ? 4
              : condition.key.startsWith("interest-")
                ? 3
                : 2
            : 0),
        0,
      );
      return {
        announcement,
        conditions,
        score,
        reason: reasonFor(conditions),
        deadline: daysRemaining(announcement.endDate, now),
      };
    })
    .filter(
      (result) =>
        !result.conditions.some(
          (condition) =>
            (condition.key === "region" || condition.key === "businessAge") &&
            condition.status === "mismatch",
        ),
    )
    .filter((result) => {
      if (!options.confirmedOnly) return true;
      const region = result.conditions.find((condition) => condition.key === "region");
      const industry = result.conditions.find((condition) => condition.key === "industry");
      return (
        region?.status === "match" &&
        result.announcement.region.includes(preferences.region) &&
        industry?.status === "match"
      );
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.deadline ?? Number.MAX_SAFE_INTEGER) - (b.deadline ?? Number.MAX_SAFE_INTEGER) ||
        a.announcement.id.localeCompare(b.announcement.id),
    )
    .slice(0, 5);
}
