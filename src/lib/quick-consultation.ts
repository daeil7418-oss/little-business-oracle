import { applicationSchema, type ApplicationInput } from "@/lib/applications";

export const CONSULTATION_INTERESTS = ["신규창업", "가게인수", "경영개선"] as const;
export type ConsultationInterest = (typeof CONSULTATION_INTERESTS)[number];

/** Keep a lightweight enquiry in the existing private approval workflow. */
export function quickConsultationInput(name: string, phone: string, interest: ConsultationInterest, consent: boolean, details?: { customerType: string; method: string; schedule?: string; concern: string }, marketingConsent = false): ApplicationInput {
  return applicationSchema.parse({
    kind: "consulting",
    name,
    phone,
    applicantType: details?.customerType ?? (interest === "경영개선" ? "기존 자영업자" : "예비창업자"),
    areas: [],
    purpose: interest,
    preferredSchedule: details?.schedule ?? "",
    consultMethod: details?.method ?? "",
    industry: "",
    concern: details?.concern ?? "",
    consent,
    marketingConsent,
  });
}