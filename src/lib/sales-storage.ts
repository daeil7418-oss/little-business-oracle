import { z } from 'zod';
export const saleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  product: z.string(), quantity: z.number().finite().nonnegative(),
  amount: z.number().finite().nonnegative(), cost: z.number().finite().nonnegative().nullable(),
  transactions: z.number().finite().nonnegative(), cancelled: z.boolean(),
});
export const uploadSchema = z.object({ id: z.string().uuid(), fileName: z.string().min(1), sales: z.array(saleSchema).min(1) });