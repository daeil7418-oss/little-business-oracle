import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOperator } from "@/lib/operator-check.server-safe";
import { inventorySchema, saleSchema } from "@/lib/sales-storage";
import { STATUSES } from "@/lib/clients";

const idSchema = z.object({ applicationId: z.string().uuid() });

export const listClients = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOperator(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("applications")
      .select("id,business_name,name,industry,areas,created_at,status")
      .eq("kind", "consulting")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error("업체 목록을 불러오지 못했습니다.");
    return data;
  });

export const getApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { data: row, error } = await context.supabase.from("applications").select("*").eq("id", data.applicationId).maybeSingle();
    if (error) throw new Error("업체 정보를 불러오지 못했습니다.");
    if (!row) throw new Error("업체를 찾지 못했습니다.");
    return row;
  });

export const updateApplicationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema.extend({ status: z.enum(STATUSES) }))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("applications").update({ status: data.status }).eq("id", data.applicationId);
    if (error) throw new Error("상태를 바꾸지 못했습니다.");
    return { ok: true };
  });

export const getClientData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const [s, i] = await Promise.all([
      context.supabase.from("client_sales_uploads").select("file_name,sales").eq("application_id", data.applicationId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      context.supabase.from("client_inventory_uploads").select("file_name,inventory").eq("application_id", data.applicationId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    if (s.error || i.error) throw new Error("업체 자료를 불러오지 못했습니다.");
    return {
      salesFileName: s.data?.file_name ?? "",
      sales: s.data ? saleSchema.array().parse(s.data.sales) : [],
      inventory: i.data ? inventorySchema.array().parse(i.data.inventory) : [],
    };
  });

export const saveClientSales = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema.extend({ fileName: z.string().min(1).max(200), sales: z.array(saleSchema).min(1) }))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("client_sales_uploads").insert({ application_id: data.applicationId, file_name: data.fileName, sales: data.sales });
    if (error) throw new Error("업체 매출을 저장하지 못했습니다.");
    return { ok: true };
  });

export const saveClientInventory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema.extend({ fileName: z.string().min(1).max(200), inventory: z.array(inventorySchema).min(1) }))
  .handler(async ({ context, data }) => {
    await assertOperator(context.supabase, context.userId);
    const { error } = await context.supabase.from("client_inventory_uploads").insert({ application_id: data.applicationId, file_name: data.fileName, inventory: data.inventory });
    if (error) throw new Error("업체 재고를 저장하지 못했습니다.");
    return { ok: true };
  });
