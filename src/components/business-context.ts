import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { User } from "@supabase/supabase-js";
import type { Sale, InventoryRow } from "@/lib/business";

type Task = { text: string; done: boolean };
export type BusinessState = {
  sales: Sale[];
  demo: boolean;
  user: User | null;
  isOperator: boolean;
  clientId: string | null;
  setClientId: (id: string | null) => void;
  loading: boolean;
  storageError: string;
  savedFileName: string;
  saveUpload: (name: string, rows: Sale[]) => Promise<void>;
  saveInventory: (name: string, rows: InventoryRow[]) => Promise<void>;
  inventoryRows: InventoryRow[];
  retryLoad: () => void;
  showDemo: () => void;
  showSaved: () => void;
  period: string;
  grouping: string;
  setPeriod: (value: string) => void;
  setGrouping: (value: string) => void;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  confirmedOrders: string[];
  setConfirmedOrders: Dispatch<SetStateAction<string[]>>;
};

// Keep context identity outside the hot-reloaded provider component module.
export const BusinessContext = createContext<BusinessState | null>(null);

export function useBusinessState() {
  const state = useContext(BusinessContext);
  if (!state) throw new Error("BusinessProvider is required");
  return state;
}
