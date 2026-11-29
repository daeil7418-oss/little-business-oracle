import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Check, Download, FileUp, Printer, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReportExportControls } from '@/components/report-export-controls';
import { deliverFile } from '@/lib/file-download';
import { openPdfForPrint } from '@/lib/pdf-print';
import { hasPdfHeader, reportPdfProblem } from '@/lib/report-files';
import { clientTabs, type Status } from '@/lib/clients';
import { DIAGNOSIS_STATUSES, summarize } from '@/lib/diagnosis';
import { initialDemoChange, makeDemoDiagnoses, makeDemoReport, reviewDemo, type DemoClient } from '@/lib/institution-demo';
import { useGuest } from './guest-context';
import { GuestAnalysis } from './guest-analysis';
const input = 'w-full min-h-12 rounded-md border border-border bg-card p-3';
const titles = { dashboard: '경영 대시보드', sales: '매출·상품 분석', inventory: '재고·발주 관리', profit: '수익성 분석', operations: '고객·운영 관리' };
export function GuestWorkspace({ view }: { view: keyof typeof titles }) {
  const { clients, selectedId, select, change } = useGuest();
  const selected = clients.find(c => c.id === selectedId) ?? clients[0];
  if (!selected) return null;
  const state = change(selected);
  return <><h1 className="text-3xl font-bold">{titles[view]}</h1><label className="my-5 block font-bold">업체 선택<select aria-label="업체 선택" value={selected.id} onChange={e => select(e.target.value)} className={input}>{clients.map(c => <option key={c.id} value={c.id}>{c.name} · {c.industry}</option>)}</select></label><div className="mb-6 flex flex-wrap items-center gap-3 border-b border-border pb-4"><strong>{selected.name}</strong><span>{selected.industry}</span><span>{selected.areas.join(', ')}</span><span className="badge neutral">{state.status}</span><Button variant="link" asChild><Link to="/guest/applications/$id" params={{ id: selected.id }}>신청·보고서 관리</Link></Button></div><GuestAnalysis client={selected} view={view} /></>;
}
export function GuestApplications() {
  const { clients, change, select } = useGuest();
  return <><h1 className="text-3xl font-bold">컨설팅 신청 관리</h1><p className="text-muted-foreground">가상 업체 {clients.length}곳</p><div className="table-scroll mt-5"><table className="product-table"><thead><tr><th>상태</th><th>업체명</th><th>업종</th><th>신청 분야</th><th>신청일</th><th>상세</th></tr></thead><tbody>{clients.map(c => <tr key={c.id}><td><span className="badge neutral">{change(c).status}</span></td><td><Link to="/guest/applications/$id" params={{ id: c.id }} onClick={() => select(c.id)} className="font-bold text-primary underline">{c.name}</Link></td><td>{c.industry}</td><td>{c.areas.join(', ')}</td><td>2026-11-21</td><td><Button variant="outline" asChild><Link to="/guest/applications/$id" params={{ id: c.id }}>신청 상세</Link></Button></td></tr>)}</tbody></table></div></>;
}
function GuestPdfAttachment() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function attach(next: File | undefined) {
    if (!next) return;
    setBusy(true); setError('');
    try { const problem = reportPdfProblem(next.name, next.size); if (problem) throw new Error(problem); if (!hasPdfHeader(new Uint8Array(await next.slice(0,5).arrayBuffer()))) throw new Error('올바른 PDF 파일이 아닙니다.'); setFile(next); }
    catch(e) { setError(e instanceof Error ? e.message : '파일을 확인하지 못했습니다.'); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 border-t border-border pt-5"><h3 className="text-xl font-bold">수정 PDF 첨부 체험</h3><p className="text-muted-foreground">가상 보고서만 사용해 주세요. 서버로 전송하지 않으며, 이 화면을 떠나면 첨부는 사라집니다.</p><div className="rounded-md border-2 border-dashed border-border p-5" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void attach(e.dataTransfer.files[0]); }}><label className="flex flex-wrap items-center gap-3"><FileUp />수정 PDF 선택 (20MB 이하)<input aria-label="수정 PDF 선택" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={e => { void attach(e.target.files?.[0]); e.target.value = ''; }} /></label></div>{busy && <p role="status">PDF를 확인하고 있어요…</p>}{file && <><p role="status">가상 수정본 첨부 완료 · {file.name}</p><div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => void deliverFile(file,file.name)}><Download />수정 PDF 내려받기</Button><Button variant="outline" onClick={() => { try { openPdfForPrint(file); } catch(e) { setError(e instanceof Error ? e.message : '인쇄할 수 없습니다.'); } }}><Printer />수정 PDF 인쇄</Button></div></>}{error && <p className="text-destructive" role="alert">{error}</p>}</section>;
}
export function GuestClientDetail({ id }: { id: string }) {
  const { clients, change, update, select } = useGuest();
  const client = clients.find(c => c.id === id);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  if (!client) return <p role="alert">가상 업체를 찾을 수 없습니다. <Link to="/guest/applications">목록으로 돌아가기</Link></p>;
  const state = change(client);
  const edit = (next: typeof state) => { update(id,next); setMessage('체험 내용에 반영했습니다.'); };
  const editReport = (next: typeof state) => edit({ ...next, confirmedAt: '', status: next.status === '리포트 준비 완료' ? '분석 중' : next.status });
  return <div className="space-y-6"><Button variant="link" asChild><Link to="/guest/applications">신청 목록</Link></Button><h1 className="text-3xl font-bold">{client.name}</h1><p>{client.applicant} · {client.industry} · <strong>{state.status}</strong></p><p>신청번호: GUEST-{id.toUpperCase()} · 연락처: 가상 연락처 (연결 안 됨)</p><p>신청 분야: {client.areas.join(', ')}</p><p>고민: {client.concern}</p><Button variant="outline" asChild><Link to="/guest" onClick={() => select(id)}>이 업체 대시보드</Link></Button>
    <section className="space-y-4 border-t border-border pt-5"><h2 className="text-2xl font-bold">신청 검토</h2><label className="block">자료 요청 메시지<textarea aria-label="자료 요청 메시지" className={input} maxLength={1000} value={state.requestMessage} onChange={e => edit({ ...state, requestMessage: e.target.value })} /></label><Button onClick={() => { try { edit(reviewDemo(state,'approve')); setError(''); } catch(e) { setError(e instanceof Error ? e.message : '승인할 수 없습니다.'); } }}><Check />승인하고 자료 요청하기</Button><label className="block">거부 사유<textarea aria-label="거부 사유" className={input} maxLength={1000} value={state.rejectionReason} onChange={e => edit({ ...state, rejectionReason: e.target.value })} /></label><Button variant="outline" disabled={!state.rejectionReason.trim()} onClick={() => { try { edit(reviewDemo(state,'reject')); } catch(e) { setError(e instanceof Error ? e.message : '거부할 수 없습니다.'); } }}>거부하기</Button></section>
    <section className="space-y-4 border-t border-border pt-5"><h2 className="text-2xl font-bold">분석 자료</h2>{client.sales.length ? <><p>기관 체험용 가상 매출 {client.sales.length}행 · 재고 {client.inventory.length}품목</p><Button variant="outline" onClick={() => edit({ ...state, status: '분석 중', confirmedAt: '' })}>분석 시작</Button></> : <p>자료 없음 · 자료 요청 메시지와 승인·거부를 체험할 수 있습니다.</p>}</section>
    <section className="space-y-4 border-t border-border pt-5"><h2 className="text-2xl font-bold">분야별 분석 · 컨설턴트 코멘트</h2>{clientTabs(client.areas).map(a => <label className="block" key={a.view}>{a.label}<textarea aria-label={`${a.label} 의견`} className={`${input} min-h-32`} maxLength={3000} value={state.opinions[a.label] ?? ''} onChange={e => editReport({ ...state, opinions: { ...state.opinions, [a.label]: e.target.value } })} /></label>)}<label className="block">컨설턴트 코멘트<textarea aria-label="컨설턴트 코멘트" className={`${input} min-h-32`} maxLength={3000} value={state.comment} onChange={e => editReport({ ...state, comment: e.target.value })} /></label><div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => { update(id,state); setMessage('체험 내용을 이 브라우저에 저장했습니다.'); }}><Save />체험 내용 저장</Button><Button disabled={!client.sales.length} onClick={() => { edit({ ...state, status: '리포트 준비 완료' as Status, confirmedAt: new Date().toISOString() }); setMessage('가상 분석을 확정했습니다. 보고서를 내려받을 수 있습니다.'); }}><Check />분석 확정</Button><Button variant="ghost" onClick={() => edit(initialDemoChange(client))}>이 업체 초기화</Button></div></section>
    {message && <p role="status" className="text-success">{message}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}<ReportExportControls report={makeDemoReport(client,state)} /><GuestPdfAttachment />
  </div>;
}
export function GuestDiagnostics() {
  const [rows, setRows] = useState(makeDemoDiagnoses);
  const [selectedId, setSelectedId] = useState('diagnosis-01');
  const [notes, setNotes] = useState<Record<string,string>>({});
  const [message, setMessage] = useState('');
  const selected = rows.find(r => r.id === selectedId);
  return <div className="space-y-6"><h1 className="text-3xl font-bold">창업 진단 · 상담 관리</h1><p>가상 진단 신청 {rows.length}건 · 화면을 떠나면 변경 내용이 초기화됩니다.</p><div className="table-scroll"><table className="product-table"><thead><tr><th>신청자</th><th>유형</th><th>상태</th><th>확인</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.answers.customerType}</td><td>{r.status}</td><td><Button variant="outline" onClick={() => setSelectedId(r.id)}>진단 상세</Button></td></tr>)}</tbody></table></div>{selected && <section className="space-y-4 border-t border-border pt-5"><h2 className="text-2xl font-bold">{selected.name}</h2><dl>{summarize(selected.answers).map(s => <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-2" key={s.label}><dt className="font-bold">{s.label}</dt><dd>{s.value}</dd></div>)}</dl><label className="block">진단 상태<select aria-label="진단 상태" className={input} value={selected.status} onChange={e => setRows(prev => prev.map(r => r.id === selected.id ? { ...r, status: e.target.value } : r))}>{DIAGNOSIS_STATUSES.map(s => <option key={s}>{s}</option>)}</select></label><label className="block">관리자 메모<textarea aria-label="관리자 메모" maxLength={3000} className={input} value={notes[selected.id] ?? ''} onChange={e => setNotes(prev => ({ ...prev, [selected.id]: e.target.value }))} /></label><Button onClick={() => setMessage('가상 진단의 상태와 메모를 현재 체험 화면에 반영했습니다.')}><Save />체험 내용 저장</Button>{message && <p role="status">{message}</p>}</section>}</div>;
}
