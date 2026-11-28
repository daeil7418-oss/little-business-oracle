import { z } from "zod";

const recordSchema = z.object({
  version: z.string(),
  privacy: z.object({ accepted: z.boolean(), acceptedAt: z.string().datetime() }),
  marketing: z.object({ accepted: z.boolean(), channel: z.literal("kakao"), acceptedAt: z.string().datetime().nullable() }),
});

/** Only mount inside operator-authorized details; absence is never consent. */
export function ConsentRecord({ value }: { value: unknown }) {
  const parsed = recordSchema.safeParse(value);
  if (!parsed.success) return <p className="text-muted-foreground">별도 동의 기록 없음 · 마케팅 수신 동의는 확인되지 않았습니다.</p>;
  const record = parsed.data;
  const date = new Date(record.privacy.acceptedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
  return <dl className="dx-summary" aria-label="고객 동의 기록">
    <div><dt>개인정보 동의</dt><dd>{record.privacy.accepted ? "동의" : "미동의"} · {date}</dd></div>
    <div><dt>카카오톡 마케팅</dt><dd>{record.marketing.accepted ? "수신 동의" : "수신 미동의"}</dd></div>
    <div><dt>동의 내용 버전</dt><dd>{record.version}</dd></div>
  </dl>;
}