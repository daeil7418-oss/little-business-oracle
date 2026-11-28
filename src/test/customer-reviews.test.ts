import { describe, expect, it } from "vitest";
import { canPublishReview, reviewSchema } from "@/lib/customer-reviews";

describe("real customer review publication", () => {
  it("does not publish an unregistered review", () => {
    expect(reviewSchema.safeParse({ displayName: "", content: "", consentConfirmed: true, isPublished: true }).success).toBe(false);
  });
  it("requires customer consent before publishing", () => {
    expect(reviewSchema.safeParse({ displayName: "고객", content: "고객이 제공한 내용", consentConfirmed: false, isPublished: true }).success).toBe(false);
    expect(canPublishReview({ is_published: true, consent_confirmed: false })).toBe(false);
  });
  it("keeps unpublished real reviews off the homepage", () => {
    expect(canPublishReview({ is_published: false, consent_confirmed: true })).toBe(false);
    expect(canPublishReview({ is_published: true, consent_confirmed: true })).toBe(true);
  });
});