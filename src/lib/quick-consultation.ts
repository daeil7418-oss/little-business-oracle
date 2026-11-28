import { applicationSchema, type ApplicationInput } from "@/lib/applications";

export const CONSULTATION_INTERESTS = ["신규창업", "가게인수", "경영개선"] as const;
export type ConsultationInterest = (typeof CONSULTATION_INTERESTS)[number];

/** Keep a lightweight enquiry in the existing private approval workflow. */
export function quickConsultationInput(name: string, phone: string, interest: ConsultationInterest, consent: boolean): ApplicationInput {
  return applicationSchema.parse({
    kind: "consulting",
    name,
    phone,
    applicantType: interest === "경영개선" ? "자영업자" : "예비창업자",
    areas: ["수익성 분석"],
    industry: "",
    concern: `간편 상담 · 관심 분야: ${interest} (세부 분석 분야는 상담 후 확인)`,
    consent,
  });
}