import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  ANNUAL_REVENUES,
  BUSINESS_AGES,
  INTERESTS,
  REGIONS,
} from "./support-recommendations";

const preferenceSchema = z.object({
  industry: z.string().trim().max(50),
  region: z.enum(REGIONS),
  businessAge: z.enum(BUSINESS_AGES),
  annualRevenue: z.enum(ANNUAL_REVENUES),
  interests: z.array(z.enum(INTERESTS)).max(4),
});

export const getSupportPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("support_preferences")
      .select("industry,region,business_age,annual_revenue,interests")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("지원사업 조건을 불러오지 못했습니다.");
    if (!data) return null;
    const parsed = preferenceSchema.safeParse({
      industry: data.industry,
      region: data.region,
      businessAge: data.business_age,
      annualRevenue: data.annual_revenue,
      interests: data.interests,
    });
    return parsed.success ? parsed.data : null;
  });

export const saveSupportPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(preferenceSchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("support_preferences").upsert({
      user_id: context.userId,
      industry: data.industry,
      region: data.region,
      business_age: data.businessAge,
      annual_revenue: data.annualRevenue,
      interests: data.interests,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("지원사업 조건을 저장하지 못했습니다.");
    return data;
  });
