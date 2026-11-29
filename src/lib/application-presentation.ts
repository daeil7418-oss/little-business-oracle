import { CUSTOMER_TYPES, customerTypeLabel } from "@/lib/customer-types";

/** Read legacy quick-form metadata without rewriting or guessing stored customer answers. */
export function applicationPresentation<T extends {
  applicant_type: string; concern: string; areas: string[];
  consultation_purpose: string; preferred_schedule_text: string; consult_method: string;
}>(row: T): T {
  if (!row.concern.startsWith("간편 상담 · 관심 분야:"))
    return { ...row, applicant_type: customerTypeLabel(row.applicant_type) };
  const type = row.concern.match(/고객 유형: (.*?) · 상담 방식:/)?.[1];
  return {
    ...row,
    applicant_type: type && (CUSTOMER_TYPES as readonly string[]).includes(type) ? type : customerTypeLabel(row.applicant_type),
    consultation_purpose: row.consultation_purpose || row.concern.match(/관심 분야: (.*?) \(세부 분석 분야/)?.[1] || "",
    preferred_schedule_text: row.preferred_schedule_text || row.concern.match(/ · 희망 일정: ([^\n]*)/)?.[1] || "",
    consult_method: row.consult_method || row.concern.match(/ · 상담 방식: (.*?) · 희망 일정:/)?.[1] || "",
    // A legacy default was provisional, not a customer's selected analysis area.
    areas: row.concern.includes("세부 분석 분야는 상담 후 확인") && row.areas.length === 1 && row.areas[0] === "수익성 분석" ? [] : row.areas,
    concern: row.concern.match(/\n주요 상담 내용: ([\s\S]*)/)?.[1] ?? row.concern,
  };
}