import { z } from "zod";

export const MAX_SPREADSHEET_FILE_SIZE = 10 * 1024 * 1024;

export function spreadsheetFileError(fileName: string, size: number): string | null {
  if (!/\.(csv|xlsx|xls)$/i.test(fileName)) {
    return "엑셀 또는 CSV 파일만 업로드할 수 있습니다.";
  }
  if (size > MAX_SPREADSHEET_FILE_SIZE) {
    return "파일은 10MB 이하만 업로드할 수 있습니다.";
  }
  return null;
}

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
