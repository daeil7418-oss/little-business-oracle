import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, MessageCircle, PackagePlus, RefreshCw, Save } from "lucide-react";
import { deliverFile } from "@/lib/file-download";
import { prepareBriefingPackage, type SharePackage } from "@/lib/briefing-package";
import { getDailyBriefing } from "@/lib/daily-briefings.functions";
import { getSupportPreferences, saveSupportPreferences } from "@/lib/support-preferences.functions";
import {
  ANNUAL_REVENUES,
  BUSINESS_AGES,
  DEFAULT_SUPPORT_PREFERENCES,
  REGIONS,
  type SupportPreferences,
} from "@/lib/support-recommendations";
import { useBusinessState } from "./business-context";
import { Button } from "@/components/ui/button";
import { MessageResponse } from "@/components/ai-elements/message";

export function DailyBriefing({ onAsk }: { onAsk: () => void }) {
  const { user, sales } = useBusinessState();
  const get = useServerFn(getDailyBriefing);
  const getPreferences = useServerFn(getSupportPreferences);
  const putPreferences = useServerFn(saveSupportPreferences);
  const cache = useQueryClient();
  const [regenerating, setRegenerating] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [preparingPackage, setPreparingPackage] = useState(false);
  const [sharePackage, setSharePackage] = useState<SharePackage | null>(null);
  const [profile, setProfile] = useState<SupportPreferences>(DEFAULT_SUPPORT_PREFERENCES);
  const queryKey = ["member", "daily-briefing", user?.id];
  const preferenceKey = ["member", "support-preferences", user?.id];
  const query = useQuery({
    queryKey,
    queryFn: () => get({ data: { regenerate: false } }),
    enabled: Boolean(user),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: true,
    refetchInterval: (current) => (current.state.data?.status === "generating" ? 2000 : false),
    retry: false,
  });
  const savedPreferences = useQuery({
    queryKey: preferenceKey,
    queryFn: () => getPreferences(),
    enabled: Boolean(user),
    retry: false,
  });

  useEffect(() => {
    if (savedPreferences.data) setProfile(savedPreferences.data);
  }, [savedPreferences.data]);

  function updateProfile<K extends keyof SupportPreferences>(key: K, value: SupportPreferences[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
    setProfileMessage("");
  }

  async function regenerate() {
    setRegenerating(true);
    setError("");
    try {
      const result = await get({ data: { regenerate: true } });
      cache.setQueryData(queryKey, result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "브리핑을 다시 만들지 못했습니다.");
    } finally {
      setRegenerating(false);
    }
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!profile.industry.trim()) {
      setProfileMessage("업종을 입력해 주세요.");
      return;
    }
    setSavingProfile(true);
    setError("");
    setProfileMessage("");
    try {
      const saved = await putPreferences({ data: profile });
      cache.setQueryData(preferenceKey, saved);
      const result = await get({ data: { regenerate: true } });
      cache.setQueryData(queryKey, result);
      setProfileMessage("바뀐 조건으로 브리핑을 저장했습니다.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "조건 저장 또는 브리핑 생성에 실패했습니다.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  if (!user) return null;
  const briefing = query.data;

  async function preparePackage() {
    if (!briefing?.content || !sales.length) return;
    setPreparingPackage(true);
    setError("");
    try {
      setSharePackage(
        await prepareBriefingPackage({
          content: briefing.content,
          date: briefing.date,
          profile,
          sales,
        }),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "공유 파일을 준비하지 못했습니다.");
    } finally {
      setPreparingPackage(false);
    }
  }

  return (
    <section className="panel daily-briefing" aria-labelledby="daily-briefing-title">
      <div className="daily-briefing-heading">
        <div>
          <span className="eyebrow">
            새빛온케어 · {profile.region} · {profile.industry || "업종 기록 없음"}
          </span>
          <h2 id="daily-briefing-title">오늘의 브리핑</h2>
          <p>내 사업 조건을 바꾸면 그 지역과 업종에 맞춰 다시 보고해 드려요.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={regenerate}
          disabled={regenerating || savingProfile || briefing?.status === "generating"}
        >
          <RefreshCw className={regenerating ? "animate-spin" : ""} />
          다시 만들기
        </Button>
      </div>

      <form className="briefing-profile" onSubmit={saveProfile}>
        <div className="briefing-profile-fields">
          <label htmlFor="briefing-industry">
            <span>업종</span>
            <input
              id="briefing-industry"
              value={profile.industry}
              onChange={(event) => updateProfile("industry", event.target.value)}
              placeholder="예: 음식점업"
              maxLength={50}
            />
          </label>
          <label htmlFor="briefing-region">
            <span>지역</span>
            <select
              id="briefing-region"
              value={profile.region}
              onChange={(event) =>
                updateProfile("region", event.target.value as SupportPreferences["region"])
              }
            >
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="briefing-business-age">
            <span>업력</span>
            <select
              id="briefing-business-age"
              value={profile.businessAge}
              onChange={(event) =>
                updateProfile(
                  "businessAge",
                  event.target.value as SupportPreferences["businessAge"],
                )
              }
            >
              {BUSINESS_AGES.map((age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="briefing-annual-revenue">
            <span>연 매출</span>
            <select
              id="briefing-annual-revenue"
              value={profile.annualRevenue}
              onChange={(event) =>
                updateProfile(
                  "annualRevenue",
                  event.target.value as SupportPreferences["annualRevenue"],
                )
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
        <div className="briefing-profile-footer">
          <small>광역 지역은 표시된 대표 관측 지점의 날씨를 사용합니다.</small>
          <Button type="submit" variant="secondary" size="sm" disabled={savingProfile}>
            <Save />
            {savingProfile ? "조건으로 다시 만드는 중…" : "조건 저장하고 브리핑 만들기"}
          </Button>
        </div>
        {profileMessage && <p className="form-success">{profileMessage}</p>}
      </form>

      {query.isLoading || briefing?.status === "generating" || savingProfile ? (
        <p className="briefing-status" role="status">
          사장님의 오늘 자료를 살펴 브리핑을 준비하고 있어요…
        </p>
      ) : briefing?.content ? (
        <div className="briefing-message">
          <span className="consultation-label">AI 경영비서 · {briefing.date}</span>
          <MessageResponse>{briefing.content}</MessageResponse>
          <small>{briefing.cached ? "저장된 오늘 브리핑" : "새로 작성한 오늘 브리핑"}</small>
        </div>
      ) : query.error ? (
        <p className="form-error" role="alert">
          {query.error instanceof Error ? query.error.message : "브리핑을 불러오지 못했습니다."}
        </p>
      ) : null}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="daily-briefing-actions">
        <Button variant="outline" className="daily-briefing-ask" onClick={onAsk}>
          <MessageCircle />
          오늘의 브리핑에 없는 질문을 직접 물어줘
        </Button>
        {sharePackage ? (
          <Button onClick={() => void deliverFile(sharePackage.blob, sharePackage.fileName)}>
            <Download />
            브리핑·매출 ZIP 다운로드
          </Button>
        ) : (
          <Button
            variant="secondary"
            disabled={preparingPackage || !briefing?.content || !sales.length}
            onClick={preparePackage}
          >
            <PackagePlus />
            {preparingPackage ? "PDF와 엑셀을 만드는 중…" : "PDF·매출 엑셀 한 파일 준비"}
          </Button>
        )}
        <small>브리핑 PDF와 전체 매출 엑셀을 ZIP 한 파일에 담아 공유합니다.</small>
      </div>
    </section>
  );
}
