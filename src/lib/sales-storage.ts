import { z } from "zod";
export const saleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  product: z.string(),
  quantity: z.number().finite().nonnegative(),
  amount: z.number().finite().nonnegative(),
  cost: z.number().finite().nonnegative().nullable(),
  transactions: z.number().finite().nonnegative(),
  cancelled: z.boolean(),
  category: z.string().optional(),
  unit: z.string().optional(),
});
export const uploadSchema = z.object({
  id: z.string().uuid(),
  fileName: z.string().min(1),
  sales: z.array(saleSchema).min(1),
});
export const inventorySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  name: z.string().min(1),
  category: z.string(),
  stock: z.number().finite().nonnegative(),
  unit: z.string(),
  daily: z.number().finite().nonnegative(),
  lead: z.number().finite().nonnegative(),
  safety: z.number().finite().nonnegative(),
  incoming: z.number().finite().nonnegative(),
  unitCost: z.number().finite().nonnegative().nullable().optional(),
});
export const inventoryUploadSchema = z.object({
  id: z.string().uuid(),
  fileName: z.string().min(1),
  inventory: z.array(inventorySchema).min(1),
});
