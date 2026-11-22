import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { demoSales, linkInventoryCosts, type Sale, type InventoryRow } from "@/lib/business";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getLatestSales, saveSalesUpload } from "@/lib/sales.functions";
import { getLatestInventory, saveInventoryUpload } from "@/lib/inventory.functions";
import { getClientData, saveClientInventory, saveClientSales } from "@/lib/clients.functions";
import { getAnalysisPreferences, saveAnalysisPreferences } from "@/lib/preferences.functions";
import type { User } from "@supabase/supabase-js";
type Task = { text: string; done: boolean };
type State = {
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
const BusinessContext = createContext<State | null>(null);
export function BusinessProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [demoOverride, setDemoOverride] = useState(false);
  const currentUser = useRef<string | null>(null);
  const cache = useQueryClient();
  const getSales = useServerFn(getLatestSales);
  const putSales = useServerFn(saveSalesUpload);
  const getStock = useServerFn(getLatestInventory);
  const putStock = useServerFn(saveInventoryUpload);
  const getPrefs = useServerFn(getAnalysisPreferences);
  const putPrefs = useServerFn(saveAnalysisPreferences);
  const role = useQuery({
    queryKey: ["member", "is-operator", user?.id],
    enabled: authReady && Boolean(user),
    queryFn: async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
      return data === true;
    },
  });
  const isOperator = role.data === true;
  const enabled = authReady && isOperator;
  const [clientId, setClientIdState] = useState<string | null>(null);
  useEffect(() => {
    setClientIdState(sessionStorage.getItem("selected-client"));
  }, []);
  const setClientId = (id: string | null) => {
    setClientIdState(id);
    if (id) sessionStorage.setItem("selected-client", id);
    else sessionStorage.removeItem("selected-client");
  };
  const getClient = useServerFn(getClientData);
  const putClientSales = useServerFn(saveClientSales);
  const putClientStock = useServerFn(saveClientInventory);
  const client = useQuery({
    queryKey: ["member", "client", clientId],
    queryFn: () => getClient({ data: { applicationId: clientId! } }),
    enabled: enabled && Boolean(clientId),
    retry: false,
  });
  const saved = useQuery({
    queryKey: ["member", "sales", user?.id],
    queryFn: () => getSales(),
    enabled,
    retry: false,
  });
  const stock = useQuery({
    queryKey: ["member", "inventory", user?.id],
    queryFn: () => getStock(),
    enabled,
    retry: false,
  });
  const prefs = useQuery({
    queryKey: ["member", "preferences", user?.id],
    queryFn: () => getPrefs(),
    enabled,
    retry: false,
  });
  const viewingClient = Boolean(clientId && isOperator);
  const demo = !viewingClient && (demoOverride || (!user && !saved.data));
  const originalSales = viewingClient
    ? (client.data?.sales ?? [])
    : demo
      ? demoSales
      : (saved.data?.sales ?? []);
  const inventoryRows = viewingClient
    ? (client.data?.inventory ?? [])
    : demo
      ? [
          {
            date: "2026-11-14",
            name: "원두 (블렌드)",
            category: "음료",
            stock: 2.4,
            unit: "kg",
            daily: 0.9,
            lead: 3,
            safety: 2,
            incoming: 0,
          },
          {
            date: "2026-11-14",
            name: "우유",
            category: "음료",
            stock: 8,
            unit: "개",
            daily: 4,
            lead: 3,
            safety: 4,
            incoming: 0,
          },
          {
            date: "2026-11-14",
            name: "크루아상",
            category: "베이커리",
            stock: 12,
            unit: "개",
            daily: 8,
            lead: 2,
            safety: 8,
            incoming: 0,
          },
        ]
      : (stock.data?.inventory ?? []);
  const sales = linkInventoryCosts(originalSales, inventoryRows);
  const [localPeriod, setLocalPeriod] = useState<string | null>(null);
  const [localGrouping, setLocalGrouping] = useState<string | null>(null);
  const period = localPeriod ?? prefs.data?.period ?? "14";
  const grouping = localGrouping ?? prefs.data?.grouping ?? "일별";
  const [prefsError, setPrefsError] = useState("");
  const [tasks, setTasks] = useState(
    [
      "영업 전 기기·결제 시스템 점검",
      "매장 청소 및 위생 확인",
      "원두·우유 재고 확인",
      "고객 문의 답변 확인",
    ].map((text, i) => ({ text, done: i === 1 })),
  );
  const [confirmedOrders, setConfirmedOrders] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    const update = (next: User | null) => {
      if (!active) return;
      if (currentUser.current !== (next?.id ?? null)) {
        void cache.cancelQueries({ queryKey: ["member"] });
        cache.removeQueries({ queryKey: ["member"] });
        setDemoOverride(false);
        setLocalPeriod(null);
        setLocalGrouping(null);
        setConfirmedOrders([]);
      }
      currentUser.current = next?.id ?? null;
      setUser(next);
      setAuthReady(true);
    };
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (["INITIAL_SESSION", "SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event))
        update(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setAuthError("로그인 상태를 확인하지 못했습니다.");
        setAuthReady(true);
      } else update(data.session?.user ?? null);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [cache]);
  async function saveUpload(fileName: string, rows: Sale[]) {
    if (viewingClient && clientId) {
      await putClientSales({ data: { applicationId: clientId, fileName, sales: rows } });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["member", "client", clientId] }),
        cache.invalidateQueries({ queryKey: ["member", "application", clientId] }),
        cache.invalidateQueries({ queryKey: ["member", "clients"] }),
        cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
      ]);
      return;
    }
    const owner = user?.id;
    if (!owner) throw new Error("내 매출을 저장하려면 로그인해 주세요.");
    const result = await putSales({ data: { id: crypto.randomUUID(), fileName, sales: rows } });
    if (currentUser.current !== owner) throw new Error("계정이 변경되었습니다.");
    cache.setQueryData(["member", "sales", owner], result);
    setDemoOverride(false);
  }
  async function saveInventory(fileName: string, rows: InventoryRow[]) {
    if (viewingClient && clientId) {
      await putClientStock({ data: { applicationId: clientId, fileName, inventory: rows } });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["member", "client", clientId] }),
        cache.invalidateQueries({ queryKey: ["member", "application", clientId] }),
        cache.invalidateQueries({ queryKey: ["member", "clients"] }),
        cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
      ]);
      return;
    }
    const owner = user?.id;
    if (!owner) throw new Error("내 재고를 저장하려면 로그인해 주세요.");
    const result = await putStock({ data: { id: crypto.randomUUID(), fileName, inventory: rows } });
    if (currentUser.current !== owner) throw new Error("계정이 변경되었습니다.");
    cache.setQueryData(["member", "inventory", owner], result);
    setDemoOverride(false);
  }
  async function savePreferences(nextPeriod: string, nextGrouping: string) {
    if (!user) return;
    try {
      await putPrefs({
        data: {
          period:
            nextPeriod === "all"
              ? "all"
              : nextPeriod === "7"
                ? "7"
                : nextPeriod === "30"
                  ? "30"
                  : "14",
          grouping:
            nextGrouping === "분기별"
              ? "분기별"
              : nextGrouping === "월별"
                ? "월별"
                : nextGrouping === "주별"
                  ? "주별"
                  : "일별",
        },
      });
      setPrefsError("");
    } catch {
      setPrefsError("분석 조건을 저장하지 못했습니다.");
    }
  }
  const storageError =
    authError ||
    prefsError ||
    [saved.error, stock.error, prefs.error, viewingClient ? client.error : null]
      .map((e) => (e instanceof Error ? e.message : ""))
      .find(Boolean) ||
    "";
  return (
    <BusinessContext.Provider
      value={{
        sales,
        demo,
        user,
        isOperator,
        clientId: viewingClient ? clientId : null,
        setClientId,
        loading:
          !authReady ||
          Boolean(user && role.isPending) ||
          Boolean(enabled && (saved.isPending || stock.isPending || prefs.isPending)) ||
          Boolean(viewingClient && client.isPending),
        storageError,
        savedFileName: viewingClient
          ? (client.data?.salesFileName ?? "")
          : (saved.data?.fileName ?? ""),
        saveUpload,
        saveInventory,
        inventoryRows,
        retryLoad: () => {
          if (user) {
            if (viewingClient) void client.refetch();
            void saved.refetch();
            void stock.refetch();
            void prefs.refetch();
          }
        },
        showDemo: () => setDemoOverride(true),
        showSaved: () => setDemoOverride(false),
        period,
        grouping,
        setPeriod: (value) => {
          setLocalPeriod(value);
          void savePreferences(value, grouping);
        },
        setGrouping: (value) => {
          setLocalGrouping(value);
          void savePreferences(period, value);
        },
        tasks,
        setTasks,
        confirmedOrders,
        setConfirmedOrders,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}
export function useBusinessState() {
  const state = useContext(BusinessContext);
  if (!state) throw new Error("BusinessProvider is required");
  return state;
}
