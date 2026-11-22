import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  MapPin,
  RefreshCw,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBusinessState } from "@/components/business-context";
import { getStartupAnnouncements } from "@/lib/startup-announcements.functions";
import { getSupportPreferences, saveSupportPreferences } from "@/lib/support-preferences.functions";
import {
  ANNUAL_REVENUES,
  BUSINESS_AGES,
  DEFAULT_SUPPORT_PREFERENCES,
  INTERESTS,
  REGIONS,
  rankAnnouncements,
  type Interest,
  type SupportPreferences,
} from "@/lib/support-recommendations";
import { daysRemaining, formatAnnouncementDate } from "@/lib/startup-announcements";

export function SupportPrograms() {
  const { user } = useBusinessState();
  const cache = useQueryClient();
  const getPreferences = useServerFn(getSupportPreferences);
  const putPreferences = useServerFn(saveSupportPreferences);
  const [preferences, setPreferences] = useState<SupportPreferences>(DEFAULT_SUPPORT_PREFERENCES);
  const loadedFor = useRef<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const saved = useQuery({
    queryKey: ["member", "support-preferences", user?.id],
    queryFn: () => getPreferences(),
    enabled: Boolean(user),
    retry: false,
  });
  const announcements = useQuery({
    queryKey: ["k-startup", "announcements"],
    queryFn: () => getStartupAnnouncements(),
    staleTime: 30 * 60_000,
    refetchInterval: 24 * 60 * 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });
  useEffect(() => {
    if (!user) {
      loadedFor.current = null;
      return;
    }
    if (saved.data && loadedFor.current !== user.id) {
      setPreferences(saved.data);
      setSaveMessage("저장된 내 조건을 불러왔습니다.");
      loadedFor.current = user.id;
    }
  }, [saved.data, user]);
  const recommendations = useMemo(
    () =>
      rankAnnouncements(announcements.data?.announcements ?? [], preferences, new Date(), {
        confirmedOnly: true,
      }),
    [announcements.data?.announcements, preferences],
  );

  function update<K extends keyof SupportPreferences>(key: K, value: SupportPreferences[K]) {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaveMessage("");
  }

  function toggleInterest(interest: Interest) {
    update(
      "interests",
      preferences.interests.includes(interest)
        ? preferences.interests.filter((item) => item !== interest)
        : [...preferences.interests, interest],
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      setSaveMessage("내 조건을 저장하려면 로그인해 주세요.");
      return;
    }
    setSaving(true);
    setSaveMessage("");
    try {
      const result = await putPreferences({ data: preferences });
      cache.setQueryData(["member", "support-preferences", user.id], result);
      setSaveMessage("내 조건을 저장했습니다.");
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "조건을 저장하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="support-page">
      <section className="panel support-profile" aria-labelledby="support-profile-title">
        <div className="support-profile-heading">
          <div>
            <span className="eyebrow">내게 맞는 공고 찾기</span>
            <h2 id="support-profile-title">내 조건</h2>
            <p>조건을 저장하면 다음 방문에도 같은 기준으로 추천합니다.</p>
          </div>
          {!user && <Link to="/auth">로그인하고 조건 저장</Link>}
        </div>
        <form onSubmit={submit}>
          <div className="support-profile-fields">
            <label htmlFor="support-industry">
              <span>업종</span>
              <input
                id="support-industry"
                value={preferences.industry}
                onChange={(event) => update("industry", event.target.value)}
                placeholder="예: 음식점업"
                maxLength={50}
              />
            </label>
            <label htmlFor="support-region">
              <span>지역</span>
              <select
                id="support-region"
                value={preferences.region}
                onChange={(event) =>
                  update("region", event.target.value as SupportPreferences["region"])
                }
              >
                {REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="support-business-age">
              <span>업력</span>
              <select
                id="support-business-age"
                value={preferences.businessAge}
                onChange={(event) =>
                  update("businessAge", event.target.value as SupportPreferences["businessAge"])
                }
              >
                {BUSINESS_AGES.map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="support-annual-revenue">
              <span>연 매출 규모</span>
              <select
                id="support-annual-revenue"
                value={preferences.annualRevenue}
                onChange={(event) =>
                  update("annualRevenue", event.target.value as SupportPreferences["annualRevenue"])
                }
              >
                {ANNUAL_REVENUES.map((revenue) => (
                  <option key={revenue || "unknown"} value={revenue}>
                    {revenue || "선택 안 함"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="support-interests">
            <legend>관심 분야</legend>
            <div>
              {INTERESTS.map((interest) => {
                const selected = preferences.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    className={selected ? "selected" : ""}
                    aria-pressed={selected}
                    onClick={() => toggleInterest(interest)}
                  >
                    {selected && <Check aria-hidden="true" />}
                    {interest}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="support-save-row">
            <p role="status">{saveMessage}</p>
            <Button type="submit" disabled={saving || saved.isPending}>
              <Save aria-hidden="true" />
              {saving ? "저장 중…" : "내 조건 저장"}
            </Button>
          </div>
        </form>
      </section>

      <section className="support-results" aria-labelledby="support-results-title">
        <div className="support-results-heading">
          <div>
            <span className="eyebrow">K-Startup · 창업진흥원</span>
            <h2 id="support-results-title">지금 접수 중인 맞춤 공고</h2>
            <p>
              {preferences.region}·{preferences.industry || "업종"}임이 공고에서 확인된 항목만 5개
              이내로 추천하며 매일 자동 갱신해요.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={announcements.isFetching}
            onClick={() => void announcements.refetch()}
          >
            <RefreshCw className={announcements.isFetching ? "animate-spin" : ""} />
            새로고침
          </Button>
        </div>
        {announcements.isLoading ? (
          <div className="panel support-status" role="status">
            최신 지원사업 공고를 불러오는 중…
          </div>
        ) : announcements.data?.error ? (
          <div className="panel support-status" role="alert">
            <p>{announcements.data.error}</p>
            <Button variant="outline" size="sm" onClick={() => void announcements.refetch()}>
              다시 불러오기
            </Button>
          </div>
        ) : recommendations.length ? (
          <div className="support-recommendations">
            {recommendations.map((result, index) => {
              const item = result.announcement;
              const remaining = daysRemaining(item.endDate, new Date());
              return (
                <article className="panel support-recommendation" key={item.id}>
                  <div className="support-recommendation-top">
                    <span className="support-rank">{index + 1}</span>
                    <span className="badge">{item.field}</span>
                    {remaining !== null && (
                      <span className={`badge ${remaining <= 7 ? "warning" : "neutral"}`}>
                        {remaining === 0 ? "오늘 마감" : `D-${remaining}`}
                      </span>
                    )}
                  </div>
                  <h3>{item.title}</h3>
                  <p className="support-organization">
                    <Building2 aria-hidden="true" />
                    {item.organization}
                  </p>
                  <div className="support-reason">
                    <strong>추천 이유</strong>
                    <p>{result.reason}</p>
                  </div>
                  <ul className="support-conditions" aria-label="공고 조건 대조">
                    {result.conditions.map((condition) => (
                      <li className={condition.status} key={condition.key}>
                        {condition.label} {condition.status === "match" ? "일치" : "확인 필요"}
                      </li>
                    ))}
                  </ul>
                  <div className="support-dates">
                    <span>
                      <MapPin aria-hidden="true" /> {item.region || "지역 확인 필요"}
                    </span>
                    <span>
                      <CalendarDays aria-hidden="true" />
                      {formatAnnouncementDate(item.startDate)} –{" "}
                      {formatAnnouncementDate(item.endDate)}
                    </span>
                  </div>
                  {item.url ? (
                    <a
                      className="support-original-link"
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      공고 원문 보기 <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="support-no-link">원문 주소 확인 필요</span>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="panel support-status">
            현재 접수 중인 공고에서 {preferences.region}·{preferences.industry || "업종"} 조건이
            확인된 항목이 없습니다. 다른 지역이나 업종의 공고는 표시하지 않습니다.
          </div>
        )}
      </section>
      <p className="support-disclaimer">접수 기간과 지원 금액은 공고 원문에서 다시 확인하세요</p>
    </div>
  );
}
