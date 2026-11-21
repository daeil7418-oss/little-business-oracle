import { assertOperator } from "@/lib/operator-check.server-safe";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { inventorySchema, inventoryUploadSchema } from "./sales-storage";
export const getLatestInventory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("inventory_uploads")
      .select("id,file_name,inventory,created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error("재고를 불러오지 못했습니다. 다시 시도해 주세요.");
    return data
      ? {
          id: data.id,
          fileName: data.file_name,
          inventory: inventorySchema.array().parse(data.inventory),
        }
      : null;
  });
export const saveInventoryUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(inventoryUploadSchema)
  .handler(async ({ data, context }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("inventory_uploads").insert({
      id: data.id,
      user_id: context.userId,
      file_name: data.fileName,
      inventory: data.inventory,
    });
    if (error) throw new Error("재고를 저장하지 못했습니다. 기존 데이터는 유지됩니다.");
    return { id: data.id, fileName: data.fileName, inventory: data.inventory };
  });
