import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { answersSchema, summarize, CHECKLIST_STATUSES, DEFAULT_CHECKLIST, DIAGNOSIS_STATUSES, requestSchema } from "@/lib/diagnosis";

/** Public: anyone can send a diagnosis + consultation request. Only operators read it back. */
export const submitDiagnosis = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => requestSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("startup_diagnostics").insert({
      answers: data.answers,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      consult_method: data.method,
      consult_region: data.region,
      preferred_date: data.date || null,
      preferred_time: data.time || null,
      message: data.message,
      consent: true,
    });
    if (error) {
      console.error("diagnosis insert failed", error);
      throw new Error("신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    return { ok: true };
  });

export const listDiagnostics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase.from("startup_diagnostics").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("신청 목록을 불러오지 못했습니다.");
    return data.map(({ answers, ...row }) => { const parsed = answersSchema.safeParse(answers); return { ...row, summary: parsed.success ? summarize(parsed.data) : null }; });
  });

export const updateDiagnosis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), status: z.enum(DIAGNOSIS_STATUSES), adminNote: z.string().max(2000) }).parse(input))
  .handler(async ({ data, context }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("startup_diagnostics").update({ status: data.status, admin_note: data.adminNote, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("저장하지 못했습니다.");
    return { ok: true };
  });

export const listProducts = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("Missing public configuration");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers, signal: AbortSignal.timeout(10_000) });
      } },
    });
    const { data, error } = await client.from("service_products").select("id,name,summary,details,price_label,sort_order").eq("is_active", true).order("sort_order").limit(100);
    if (error) throw error;
    return { products: data, error: false };
  } catch {
    return { products: [], error: true };
  }
});

export const updateProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), name: z.string().trim().min(1).max(40), summary: z.string().trim().max(120), details: z.string().trim().max(600), priceLabel: z.string().trim().min(1).max(60) }).parse(input))
  .handler(async ({ data, context }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("service_products").update({ name: data.name, summary: data.summary, details: data.details, price_label: data.priceLabel, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("저장하지 못했습니다.");
    return { ok: true };
  });

/** Signed-in customer's own checklist; creates the default list the first time. */
export const getMyChecklist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sel = "id,title,done,target_date,status,admin_note,sort_order";
    const { data, error } = await context.supabase.from("action_checklists").select(sel).eq("user_id", context.userId).order("sort_order");
    if (error) throw new Error("체크리스트를 불러오지 못했습니다.");
    if (data.length) return data;
    const rows = DEFAULT_CHECKLIST.map((title, i) => ({ user_id: context.userId, title, sort_order: i }));
    const { data: made, error: e2 } = await context.supabase.from("action_checklists").insert(rows).select(sel).order("sort_order");
    if (e2) throw new Error("체크리스트를 만들지 못했습니다.");
    return made;
  });

export const updateChecklistItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), done: z.boolean(), status: z.enum(CHECKLIST_STATUSES), targetDate: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]) }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("action_checklists").update({ done: data.done, status: data.done ? "완료" : data.status, target_date: data.targetDate || null }).eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error("저장하지 못했습니다.");
    return { ok: true };
  });
