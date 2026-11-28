import { z } from 'zod';
import { metrics, type InventoryRow, type Sale } from '@/lib/business';
import { defaultAnalysisOpinion, type ClientReport } from '@/lib/client-report';
import { clientTabs, type Status } from '@/lib/clients';
import { answersSchema, type DiagnosisAnswers } from '@/lib/diagnosis';

export const isInstitutionGuestPath = (path: string) => path === '/guest' || path.startsWith('/guest/');
export const GUEST_STORAGE_KEY = 'institution-synthetic-workflow-v1';
export type DemoClient = { id: string; name: string; industry: string; applicant: string; areas: string[]; status: Status; concern: string; sales: Sale[]; inventory: InventoryRow[] };
const areas = ['매출·상품 분석', '재고·발주 관리', '수익성 분석', '고객·운영 관리'];
function sampleSales(product: string, price: number, cost: number): Sale[] {
  return Array.from({ length: 21 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, product: i % 2 ? `${product} 세트` : product, quantity: 20 + i % 7, amount: (20 + i % 7) * price, cost: (20 + i % 7) * cost, transactions: 20 + i % 7, cancelled: false, category: '주력 상품', unit: '개' }));
}
function sampleStock(name: string): InventoryRow[] {
  return [{ date: '2026-11-21', name, category: '주력 상품', stock: 12, unit: '개', daily: 8, lead: 2, safety: 10, incoming: 0, unitCost: 2000 }];
}
export function makeDemoClients(): DemoClient[] {
  return [
    { id: 'demo-cafe', name: '나침반 카페 (가상)', industry: '카페', applicant: '가상 신청자 01', areas: [...areas], status: '리포트 준비 완료', concern: '주력 메뉴와 재고 기준을 점검하고 싶어요.', sales: sampleSales('커피', 6000, 2100), inventory: sampleStock('디저트') },
    { id: 'demo-food', name: '함께 분식 (가상)', industry: '음식점', applicant: '가상 신청자 02', areas: [areas[0] ?? '', areas[2] ?? ''], status: '분석 중', concern: '매출에서 실제로 남는 돈을 알고 싶어요.', sales: sampleSales('분식', 9000, 4000), inventory: [] },
    { id: 'demo-bakery', name: '동행 베이커리 (가상)', industry: '제과점', applicant: '가상 신청자 03', areas: [...areas.slice(0, 3)], status: '자료 접수', concern: '남아서 버리는 빵을 줄이고 싶어요.', sales: sampleSales('식빵', 5000, 2300), inventory: sampleStock('식빵') },
    { id: 'demo-shop', name: '새길 생활상점 (가상)', industry: '소매업', applicant: '가상 신청자 04', areas: ['매출·상품 분석', '장부·숫자 파악 기초'], status: '승인 대기', concern: '처음 작성한 장부를 함께 살펴보고 싶어요.', sales: [], inventory: [] },
  ];
}
export const demoChangeSchema = z.object({ status: z.enum(['승인 대기', '자료 요청', '자료 접수', '분석 중', '리포트 준비 완료', '거부']), comment: z.string().max(3000), opinions: z.record(z.string().max(3000)), confirmedAt: z.string(), requestMessage: z.string().max(1000), rejectionReason: z.string().max(1000) });
export type DemoChange = z.infer<typeof demoChangeSchema>;
export function initialDemoChange(client: DemoClient): DemoChange {
  return { status: client.status, comment: '기관 제출용 가상 자료입니다. 실제 고객이나 실적이 아니며 계산 기능을 확인하기 위한 예시입니다.', opinions: Object.fromEntries(clientTabs(client.areas).map(a => [a.label, defaultAnalysisOpinion(a.view, client.sales, client.inventory)])), confirmedAt: client.status === '리포트 준비 완료' ? '2026-11-21T00:00:00.000Z' : '', requestMessage: '승인되었습니다. 분석에 필요한 매출 자료를 올려 주세요.', rejectionReason: '' };
}
export function readDemoChanges(value: string | null): Record<string, DemoChange> {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const record = parsed as Record<string, unknown>;
    return Object.fromEntries(makeDemoClients().flatMap(c => { const result = demoChangeSchema.safeParse(record[c.id]); return result.success ? [[c.id, result.data]] : []; }));
  } catch { return {}; }
}
export function makeDemoReport(client: DemoClient, change: DemoChange): ClientReport | null {
  if (!change.confirmedAt || change.status !== '리포트 준비 완료') return null;
  return { businessName: client.name, industry: client.industry, confirmedAt: change.confirmedAt, sales: client.sales, inventory: client.inventory, areas: clientTabs(client.areas).map(a => ({ label: a.label, opinion: change.opinions[a.label] ?? '' })), consultantComment: `기관 제출용 가상 자료 · 실제 고객 자료 아님\n${change.comment}` };
}
export function reviewDemo(change: DemoChange, action: 'approve' | 'reject'): DemoChange {
  if (action === 'reject' && !change.rejectionReason.trim()) throw new Error('거부 사유를 적어 주세요.');
  if (action === 'approve' && !change.requestMessage.trim()) throw new Error('자료 요청 메시지를 적어 주세요.');
  return { ...change, status: action === 'approve' ? '자료 요청' : '거부', confirmedAt: '' };
}
export function demoMetrics(client: DemoClient) { return metrics(client.sales); }
export function makeDemoDiagnoses(): { id: string; name: string; status: string; answers: DiagnosisAnswers }[] {
  return [
    { id: 'diagnosis-01', name: '가상 진단 신청자 01', status: '접수 완료', answers: answersSchema.parse({ ageGroup: '50대', job: '퇴직(예정)자', method: '온라인 화상 상담', homeRegion: '경기도', itemUndecided: false, industry: '카페', item: '동네 카페', regionUndecided: false, sido: '경기도', sigungu: '양평군', funds: '5천만~1억 원', worries: ['상권 분석', '창업자금'] }) },
    { id: 'diagnosis-02', name: '가상 진단 신청자 02', status: '분석 진행 중', answers: answersSchema.parse({ customerType: '기존 자영업자', ageGroup: '60대', job: '자영업자', method: '대면 상담', homeRegion: '서울', itemUndecided: false, regionUndecided: false, worries: ['원가', '폐기량'], branchAnswers: { sales: '가상 음식점 · 운영 3년 · 월 매출 1,200만 원', costs: '월 재료비 450만 원 · 인건비 250만 원', fixedCosts: '서울 · 임대료 150만 원', stockWaste: '월 폐기 30만 원', profit: '실제 남는 돈을 확인하고 싶어요.' } }) },
  ];
}
