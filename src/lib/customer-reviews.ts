import { z } from "zod";

export const reviewSchema = z.object({
  id: z.string().uuid().optional(),
  displayName: z.string().trim().min(1).max(50),
  content: z.string().trim().min(1).max(2000),
  consentConfirmed: z.boolean(),
  isPublished: z.boolean(),
}).refine((r) => !r.isPublished || r.consentConfirmed, {
  message: "고객의 공개 동의를 확인한 뒤 게시해 주세요.", path: ["consentConfirmed"],
});

export function canPublishReview(review: { is_published: boolean; consent_confirmed: boolean }) {
  return review.is_published && review.consent_confirmed;
}