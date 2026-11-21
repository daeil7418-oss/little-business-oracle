export type StartupAnnouncement = {
  id: string;
  title: string;
  organization: string;
  region: string;
  field: string;
  target: string;
  businessAge: string;
  businessPeriod: string;
  startDate: string;
  endDate: string;
  url: string;
  recruiting: boolean;
  evidence: string;
};

type RawAnnouncement = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

export function safeExternalUrl(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

export function normalizeAnnouncement(raw: RawAnnouncement): StartupAnnouncement | null {
  const title = text(raw["biz_pbanc_nm"]);
  if (!title) return null;
  const id = text(raw["pbanc_sn"]) || safeExternalUrl(raw["detl_pg_url"]) || title;
  const evidence = [
    title,
    text(raw["intg_pbanc_biz_nm"]),
    text(raw["supt_biz_clsfc"]),
    text(raw["aply_trgt_ctnt"]),
    text(raw["support_ctnt"]),
    text(raw["pbanc_ctnt"]),
    text(raw["aply_trgt"]),
    text(raw["biz_enyy"]),
  ]
    .filter(Boolean)
    .join("\n");
  return {
    id,
    title,
    organization: text(raw["pbanc_ntrp_nm"]) || text(raw["biz_prch_dprt_nm"]) || "주관기관 확인",
    region: text(raw["supt_regin"]),
    field: text(raw["supt_biz_clsfc"]) || "창업지원",
    target: text(raw["aply_trgt"]),
    businessAge: text(raw["biz_enyy"]),
    businessPeriod: text(raw["intg_pbanc_biz_nm"]),
    startDate: text(raw["pbanc_rcpt_bgng_dt"]),
    endDate: text(raw["pbanc_rcpt_end_dt"]),
    url: safeExternalUrl(raw["detl_pg_url"]) || safeExternalUrl(raw["biz_gdnc_url"]),
    recruiting: text(raw["rcrt_prgs_yn"]).toUpperCase() === "Y",
    evidence,
  };
}

export function normalizeAnnouncementPage(payload: unknown): {
  announcements: StartupAnnouncement[];
  total: number;
} {
  if (!payload || typeof payload !== "object") return { announcements: [], total: 0 };
  const page = payload as { data?: unknown; totalCount?: unknown };
  const rows = Array.isArray(page.data) ? page.data : [];
  const announcements = rows
    .filter((row): row is RawAnnouncement => Boolean(row) && typeof row === "object")
    .map(normalizeAnnouncement)
    .filter((row): row is StartupAnnouncement => row !== null);
  const total = Number(page.totalCount);
  return { announcements, total: Number.isFinite(total) ? total : announcements.length };
}

export function formatAnnouncementDate(value: string): string {
  const matched = value.match(/^(\d{4})-?(\d{2})-?(\d{2})/);
  return matched ? `${matched[1]}.${matched[2]}.${matched[3]}` : "일정 확인";
}

export function kstDateString(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function utcDay(value: string): number | null {
  const matched = value.match(/^(\d{4})-?(\d{2})-?(\d{2})/);
  if (!matched) return null;
  return Date.UTC(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3]));
}

export function daysRemaining(endDate: string, now: Date): number | null {
  const endUtc = utcDay(endDate);
  const todayUtc = utcDay(kstDateString(now));
  return endUtc === null || todayUtc === null ? null : Math.round((endUtc - todayUtc) / 86_400_000);
}

export function isAcceptingNow(item: StartupAnnouncement, now: Date): boolean {
  if (!item.recruiting) return false;
  const today = utcDay(kstDateString(now));
  const start = utcDay(item.startDate);
  const end = utcDay(item.endDate);
  return today !== null && start !== null && end !== null && start <= today && today <= end;
}
