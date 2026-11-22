import { metrics, type Sale, type InventoryRow } from "@/lib/business";

/** Only evidence belonging to a selected client can populate the dashboard. */
export function dashboardAvailability(clientId: string | null, sales: Sale[], inventory: InventoryRow[]) {
  const selected = Boolean(clientId);
  return {
    sales: selected && sales.some((row) => !row.cancelled),
    inventory: selected && inventory.length > 0,
    profit: selected && metrics(sales).grossProfit !== null,
    // No client customer-record upload exists yet; sales are not customer records.
    operations: false,
  };
}