import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
export const partSchema = z.object({ type: z.literal("text"), text: z.string() });
export const getConsultations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result: {
      id: string;
      role: "user" | "assistant";
      parts: { type: "text"; text: string }[];
      topic: string;
      createdAt: string;
    }[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await context.supabase
        .from("consultation_messages")
        .select("id,role,parts,topic,created_at")
        .eq("user_id", context.userId)
        .order("created_at")
        .order("id")
        .range(offset, offset + 999);
      if (error) throw new Error("상담 기록을 불러오지 못했습니다.");
      result.push(
        ...data.map((r) => ({
          id: r.id,
          role: z.enum(["user", "assistant"]).parse(r.role),
          parts: partSchema.array().parse(r.parts),
          topic: r.topic,
          createdAt: r.created_at,
        })),
      );
      if (data.length < 1000) break;
    }
    return result;
  });
export const saveConsultation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      role: z.enum(["user", "assistant"]),
      text: z.string().min(1),
      topic: z.enum(["startup", "business"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("consultation_messages")
      .insert({
        id: data.id,
        user_id: context.userId,
        role: data.role,
        parts: [{ type: "text", text: data.text }],
        topic: data.topic,
      });
    if (error && error.code !== "23505") throw new Error("상담 내용을 저장하지 못했습니다.");
    const { data: row, error: readError } = await context.supabase
      .from("consultation_messages")
      .select("id,role,parts,topic,created_at")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (readError || !row) throw new Error("상담 저장을 확인하지 못했습니다.");
    return {
      id: row.id,
      role: z.enum(["user", "assistant"]).parse(row.role),
      parts: partSchema.array().parse(row.parts),
      topic: row.topic,
      createdAt: row.created_at,
    };
  });
