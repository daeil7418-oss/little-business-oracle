import { assertOperator } from "@/lib/operator-check.server-safe";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { uploadSchema, saleSchema } from "./sales-storage";
export const getLatestSales = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("sales_uploads")
      .select("id,file_name,sales,created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error("저장된 매출을 불러오지 못했습니다. 다시 시도해 주세요.");
    if (!data) return null;
    return {
      id: data.id,
      fileName: data.file_name,
      sales: saleSchema.array().parse(data.sales),
      createdAt: data.created_at,
    };
  });
export const saveSalesUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(uploadSchema)
  .handler(async ({ data, context }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("sales_uploads").insert({
      id: data.id,
      user_id: context.userId,
      file_name: data.fileName,
      sales: data.sales,
    });
    if (error && error.code !== "23505")
      throw new Error("매출을 저장하지 못했습니다. 기존 분석은 유지됩니다. 다시 시도해 주세요.");
    const { data: saved, error: readError } = await context.supabase
      .from("sales_uploads")
      .select("id,file_name,sales,created_at")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (readError || !saved)
      throw new Error("저장 확인에 실패했습니다. 저장된 내역을 다시 불러와 주세요.");
    return {
      id: saved.id,
      fileName: saved.file_name,
      sales: saleSchema.array().parse(saved.sales),
      createdAt: saved.created_at,
    };
  });
