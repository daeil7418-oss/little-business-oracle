import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { GUEST_STORAGE_KEY, initialDemoChange, makeDemoClients, readDemoChanges, type DemoChange, type DemoClient } from '@/lib/institution-demo';
const Context = createContext<{ clients: DemoClient[]; selectedId: string; select: (id: string) => void; change: (c: DemoClient) => DemoChange; update: (id: string, change: DemoChange) => void; reset: () => void } | null>(null);
export function GuestProvider({ children }: { children: ReactNode }) {
  const [clients] = useState(makeDemoClients);
  const [selectedId, select] = useState('demo-cafe');
  const [changes, setChanges] = useState<Record<string, DemoChange>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setChanges(readDemoChanges(sessionStorage.getItem(GUEST_STORAGE_KEY))); } catch { /* Guest works without storage. */ } setReady(true); }, []);
  useEffect(() => { if (ready) { try { sessionStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(changes)); } catch { /* Session-only fallback. */ } } }, [changes, ready]);
  return <Context.Provider value={{ clients, selectedId, select, change: c => changes[c.id] ?? initialDemoChange(c), update: (id, next) => { if (clients.some(c => c.id === id)) setChanges(prev => ({ ...prev, [id]: next })); }, reset: () => { setChanges({}); select('demo-cafe'); } }}>{children}</Context.Provider>;
}
export function useGuest() { const ctx = useContext(Context); if (!ctx) throw new Error('기관 체험 화면을 다시 열어 주세요.'); return ctx; }
