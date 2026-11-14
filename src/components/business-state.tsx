import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { demoSales, type Sale } from "@/lib/business";
type Task = { text: string; done: boolean };
type State = {
  sales: Sale[];
  setSales: Dispatch<SetStateAction<Sale[]>>;
  demo: boolean;
  setDemo: Dispatch<SetStateAction<boolean>>;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  confirmedOrders: string[];
  setConfirmedOrders: Dispatch<SetStateAction<string[]>>;
};
const BusinessContext = createContext<State | null>(null);
export function BusinessProvider({ children }: { children: ReactNode }) {
  const [sales, setSales] = useState(demoSales);
  const [demo, setDemo] = useState(true);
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
        setSales,
        demo,
        setDemo,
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
