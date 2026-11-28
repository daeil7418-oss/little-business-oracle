import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { serviceProductsQuery } from "@/lib/service-products-query";
import { updatePriceProposal } from "@/lib/diagnosis.functions";
import { Button } from "@/components/ui/button";

type Price = { key: string; name: string; amount: number; confirmed: boolean; scope: string; deliverable: string; tax_note: string };

export function ServicePriceManager() {
  const q = useQuery(serviceProductsQuery);
  return <section className="mt-8"><h2>가격 및 제공 범위 관리</h2><p className="dx-help">가격 확정은 실제 운영 정책을 결정한 뒤 체크하세요. 사이트 결제 기능과는 별개입니다.</p>{q.isError || q.data?.error ? <p role="alert">가격을 불러오지 못했어요.</p> : q.data?.pricing.map(p => <PriceEditor key={`${p.key}-${p.amount}-${p.confirmed}`} price={p} />)}</section>;
}
function PriceEditor({ price }: { price: Price }) {
  const save = useServerFn(updatePriceProposal);
  const qc = useQueryClient();
  const [amount, setAmount] = useState(String(price.amount));
  const [confirmed, setConfirmed] = useState(price.confirmed);
  const [scope, setScope] = useState(price.scope);
  const [deliverable, setDeliverable] = useState(price.deliverable);
  const [taxNote, setTaxNote] = useState(price.tax_note);
  const m = useMutation({ mutationFn: () => save({ data: { key: price.key as "basic" | "custom" | "comprehensive" | "ongoing", amount: Number(amount), confirmed, scope, deliverable, taxNote } }), onSuccess: () => qc.invalidateQueries({ queryKey: serviceProductsQuery.queryKey }) });
  return <details className="home-product-details"><summary>{price.name} · {price.amount.toLocaleString("ko-KR")}원 · {price.confirmed ? "확정" : "제안"}</summary><div className="space-y-4 py-4"><label className="dx-field dx-text">가격 (원)<input type="number" min="0" max="100000000" step="1" value={amount} onChange={e => setAmount(e.target.value)} /></label><label className="dx-consent"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} /> 실제 가격을 확정했습니다</label><label className="dx-field dx-text">제공 범위<textarea value={scope} onChange={e => setScope(e.target.value)} /></label><label className="dx-field dx-text">결과물<textarea value={deliverable} onChange={e => setDeliverable(e.target.value)} /></label><label className="dx-field dx-text">부가세 안내<input value={taxNote} onChange={e => setTaxNote(e.target.value)} /></label><Button disabled={m.isPending || !amount || !Number.isInteger(Number(amount)) || Number(amount) < 0 || !scope.trim() || !deliverable.trim() || !taxNote.trim()} onClick={() => m.mutate()}>가격 안내 저장</Button>{m.isSuccess && <p role="status">저장했습니다.</p>}{m.isError && <p role="alert">저장하지 못했어요. 입력과 권한을 확인해 주세요.</p>}</div></details>;
}