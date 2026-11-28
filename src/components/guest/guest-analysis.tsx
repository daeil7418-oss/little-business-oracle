import { Link, useHydrated } from '@tanstack/react-router';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Wallet, CreditCard, TrendingUp, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { depletion, latestInventory, metrics, recommendedOrder, won } from '@/lib/business';
import { dashboardAvailability } from '@/lib/client-dashboard';
import type { DemoClient } from '@/lib/institution-demo';

export function GuestAnalysis({ client, view }: { client: DemoClient; view: 'dashboard' | 'sales' | 'inventory' | 'profit' | 'operations' }) {
  const hydrated = useHydrated();
  const m = metrics(client.sales);
  const available = dashboardAvailability(client.id, client.sales, client.inventory);
  const stock = latestInventory(client.inventory);
  const daily = new Map<string, number>();
  const products = new Map<string, { quantity: number; amount: number }>();
  for (const row of client.sales.filter(s => !s.cancelled)) { daily.set(row.date, (daily.get(row.date) ?? 0) + row.amount); const p = products.get(row.product) ?? { quantity: 0, amount: 0 }; products.set(row.product, { quantity: p.quantity + row.quantity, amount: p.amount + row.amount }); }
  const chart = [...daily].map(([date, amount]) => ({ date: date.slice(5), amount }));
  const missing = (label: string) => <p className="text-muted-foreground">{label} · 자료 없음 <Button variant="link" asChild><Link to="/guest/applications">자료 요청하기</Link></Button></p>;
  const kpis = [
    { show: available.sales, label: '총매출', value: `${won(m.revenue)}원`, note: '2026년 11월 1~21일 · 가상 자료', to: '/guest/sales', icon: Wallet },
    { show: available.sales, label: '거래 건수', value: `${won(m.transactions)}건`, note: `객단가 ${won(m.average)}원`, to: '/guest/sales', icon: CreditCard },
    { show: available.profit, label: '매출총이익', value: `${won(m.grossProfit ?? 0)}원`, note: `이익률 ${m.margin?.toFixed(1) ?? '기록 없음'}% · 영업비용 제외`, to: '/guest/profit', icon: TrendingUp },
    { show: available.inventory, label: '재고 주의 상품', value: `${stock.filter(r => r.daily > 0 && r.stock / r.daily <= 3).length}개`, note: '입고 소요 기간 확인', to: '/guest/inventory', icon: Package },
  ] as const;
  return <div className="space-y-6">
    {(view === 'dashboard' || view === 'profit' || view === 'sales') && <div className="guest-kpis">{kpis.filter(k => k.show && (view === 'dashboard' || (view === 'profit' ? k.to === '/guest/profit' || k.label === '총매출' : k.to === '/guest/sales'))).map(k => <Link key={k.label} to={k.to} className="kpi"><div className="kpi-top">{k.label}<k.icon /></div><div className="kpi-value">{k.value}</div><div className="kpi-note">{k.note}</div></Link>)}</div>}
    {(view === 'dashboard' || view === 'sales') && (available.sales ? <div className="guest-analysis-grid"><section className="panel"><div className="panel-header"><h2>매출 추이</h2><span className="badge neutral">가상 자료 · 원</span></div><div className="chart-container">{hydrated && <ResponsiveContainer width="100%" height="100%"><AreaChart data={chart} margin={{ top: 8, right: 13, left: 4, bottom: 5 }}><defs><linearGradient id="guestSalesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-fill)" stopOpacity={0.9} /><stop offset="100%" stopColor="var(--chart-fill)" stopOpacity={0.15} /></linearGradient></defs><CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={22} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} /><YAxis width={60} axisLine={false} tickLine={false} tickFormatter={v => `${v / 10000}만`} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} /><Tooltip formatter={(v: number) => [`${won(v)}원`, '매출']} /><Area type="monotone" dataKey="amount" stroke="var(--primary)" strokeWidth={2.5} fill="url(#guestSalesFill)" isAnimationActive={false} /></AreaChart></ResponsiveContainer>}</div></section><section className="panel"><div className="panel-header"><h2>인기 상품</h2></div><div className="table-scroll"><table className="product-table"><thead><tr><th>상품명</th><th>판매 수량</th><th>매출액</th></tr></thead><tbody>{[...products].sort((a,b) => b[1].amount - a[1].amount).map(([name,p]) => <tr key={name}><td>{name}</td><td>{won(p.quantity)}개</td><td>{won(p.amount)}원</td></tr>)}</tbody></table></div></section></div> : missing('매출·상품 분석'))}
    {(view === 'dashboard' || view === 'inventory') && (available.inventory ? <section className="panel"><div className="panel-header"><h2>재고 주의 · 발주 기준</h2></div>{stock.map(r => <div className="stock-row flex-wrap gap-3" key={r.name}><div><p>{r.name}</p><small>현재 {r.stock}{r.unit} · 약 {depletion(r.stock,r.daily)?.toFixed(1)}일 후 소진</small></div><span className="badge warning">{r.daily > 0 && r.stock / r.daily <= 3 ? '재고 주의' : '정상'}</span><span>추천 발주 {recommendedOrder(r.daily * r.lead,r.safety,r.stock,r.incoming)}{r.unit}</span></div>)}<p className="stock-bottom">가상 판매 속도 기준이며 실제 주문은 전송되지 않습니다.</p></section> : missing('재고·발주 관리'))}
    {(view === 'dashboard' || view === 'profit') && !available.profit && missing('수익성 분석')}
    {view === 'profit' && available.profit && <p className="border-t border-border pt-4">총매출 {won(m.revenue)}원 − 매출원가 {won(m.revenue - (m.grossProfit ?? 0))}원 = 매출총이익 {won(m.grossProfit ?? 0)}원입니다. 임대료·인건비 등 영업비용은 포함되지 않습니다.</p>}
    {(view === 'dashboard' || view === 'operations') && missing('고객·운영 관리')}
  </div>;
}
