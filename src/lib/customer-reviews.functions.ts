import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { reviewSchema } from "@/lib/customer-reviews";

export const listPublicReviews = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("후기를 불러오지 못했습니다.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.from("customer_reviews").select("id,display_name,content")
    .eq("is_published", true).eq("consent_confirmed", true).order("created_at", { ascending: false }).limit(30);
  if (error) throw new Error("후기를 불러오지 못했습니다.");
  return data;
});

export const listManagedReviews = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertOperator(context.supabase, context.userId);
  const { data, error } = await context.supabase.from("customer_reviews").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("후기를 불러오지 못했습니다.");
  return data;
});

export const saveReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewSchema.parse(input)).handler(async ({ data, context }) => {
    await assertOperator(context.supabase, context.userId);
    const row = { display_name: data.displayName, content: data.content, consent_confirmed: data.consentConfirmed, is_published: data.isPublished };
    const result = data.id
      ? await context.supabase.from("customer_reviews").update(row).eq("id", data.id).select("id").single()
      : await context.supabase.from("customer_reviews").insert(row).select("id").single();
    if (result.error) throw new Error("후기를 저장하지 못했습니다.");
    return result.data;
  });

export const deleteReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("customer_reviews").delete().eq("id", data.id);
    if (error) throw new Error("후기를 삭제하지 못했습니다.");
    return { ok: true };
  });