import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { contactInquirySchema } from "@/lib/contact-inquiry";

/** Public: anyone can leave an inquiry; only operators can read them. */
export const submitContactInquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactInquirySchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_inquiries").insert({ name: data.name, phone: data.phone, message: data.message });
    if (error) { console.error("inquiry insert failed", error.code); throw new Error("문의를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
    return { ok: true };
  });

export const listContactInquiries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase.from("contact_inquiries").select("id,name,phone,message,handled,created_at").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("문의 목록을 불러오지 못했습니다.");
    return data;
  });

export const markContactInquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), handled: z.boolean() }).parse(input))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("contact_inquiries").update({ handled: data.handled }).eq("id", data.id);
    if (error) throw new Error("처리 상태를 저장하지 못했습니다.");
    return { ok: true };
  });
