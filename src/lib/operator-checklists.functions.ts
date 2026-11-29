import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";

export const listOperatorChecklists = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase.from("action_checklists").select("id,user_id,title,done,audience,admin_note").order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("체크리스트를 불러오지 못했습니다.");
    return data;
  });

export const saveChecklistNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), note: z.string().trim().max(2000) }))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: saved, error } = await context.supabase.from("action_checklists").update({ admin_note: data.note }).eq("id", data.id).select("id").single();
    if (error || !saved) throw new Error("메모를 저장하지 못했습니다.");
    return { ok: true };
  });