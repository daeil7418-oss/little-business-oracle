import { z } from "zod";
import { isValidPhone } from "@/lib/applications";

/** Browser-safe validation for the public contact inquiry form. */
export const contactInquirySchema = z.object({
  name: z.string().trim().min(1, "이름을 적어 주세요.").max(50, "이름은 50자 이내로 적어 주세요."),
  phone: z.string().trim().refine(isValidPhone, "연락처를 정확히 적어 주세요. 예: 010-1234-5678"),
  message: z.string().trim().min(2, "문의 내용을 적어 주세요.").max(1000, "문의 내용은 1,000자 이내로 적어 주세요."),
  consent: z.literal(true, { errorMap: () => ({ message: "개인정보 수집·이용에 동의해 주세요." }) }),
});
export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;
