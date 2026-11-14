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
import { demoSales, type Sale } from "@/lib/business";
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getLatestSales, saveSalesUpload } from '@/lib/sales.functions';
import type { User } from '@supabase/supabase-js';
type Task = { text: string; done: boolean };
type State = {
  sales: Sale[];
  demo: boolean;
  user: User | null;
  loading: boolean;
  storageError: string;
  savedFileName: string;
  saveUpload: (fileName: string, sales: Sale[]) => Promise<void>;
  retryLoad: () => void;
  showDemo: () => void;
  showSaved: () => void;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  confirmedOrders: string[];
  setConfirmedOrders: Dispatch<SetStateAction<string[]>>;
};
const BusinessContext = createContext<State | null>(null);
export function BusinessProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [demoOverride, setDemoOverride] = useState(false);
  const currentUser = useRef<string | null>(null);
  const queryClient = useQueryClient();
  const getSaved = useServerFn(getLatestSales);
  const saveSaved = useServerFn(saveSalesUpload);
  const saved = useQuery({ queryKey: ['saved-sales', user?.id], queryFn: () => getSaved(), enabled: authReady && Boolean(user), retry: false });
  const demo = demoOverride || !saved.data;
  const sales = demo ? demoSales : saved.data.sales;
  useEffect(() => {
    let active = true;
    const update = (next: User | null) => {
      if (!active) return;
      if (currentUser.current !== (next?.id ?? null)) {
        queryClient.removeQueries({ queryKey: ['saved-sales'] });
        setDemoOverride(false);
      }
      currentUser.current = next?.id ?? null;
      setUser(next); setAuthReady(true); setAuthError('');
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)) update(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) { setAuthError('로그인 상태를 확인할 수 없습니다. 다시 로그인해 주세요.'); setAuthReady(true); }
      else update(data.session?.user ?? null);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [queryClient]);
  async function saveUpload(fileName: string, rows: Sale[]) {
    const owner = user?.id;
    if (!owner) throw new Error('내 매출을 저장하려면 먼저 로그인해 주세요.');
    const result = await saveSaved({ data: { id: crypto.randomUUID(), fileName, sales: rows } });
    if (currentUser.current !== owner) throw new Error('로그인 계정이 변경되었습니다. 다시 업로드해 주세요.');
    queryClient.setQueryData(['saved-sales', owner], result);
    setDemoOverride(false);
  }
  const [tasks, setTasks] = useState(
    [
      "영업 전 기기·결제 시스템 점검",
      "매장 청소 및 위생 확인",
      "원두·우유 재고 확인",
      "고객 문의 답변 확인",
    ].map((text, i) => ({ text, done: i === 1 })),
  );
  const [confirmedOrders, setConfirmedOrders] = useState<string[]>([]);
  return (
    <BusinessContext.Provider
      value={{
        sales,
        demo,
        user,
        loading: !authReady || Boolean(user && saved.isPending),
        storageError: authError || (saved.error instanceof Error ? saved.error.message : ''),
        savedFileName: saved.data?.fileName ?? '',
        saveUpload,
        retryLoad: () => { void saved.refetch(); },
        showDemo: () => setDemoOverride(true),
        showSaved: () => setDemoOverride(false),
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
