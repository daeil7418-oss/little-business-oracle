import { describe, expect, it } from 'vitest';
import { initialDemoChange, isInstitutionGuestPath, makeDemoClients, makeDemoDiagnoses, makeDemoReport, readDemoChanges, reviewDemo } from '@/lib/institution-demo';
import { metrics } from '@/lib/business';
import { buildClientReportText } from '@/lib/client-report';
function firstClient() { const c = makeDemoClients()[0]; if (!c) throw new Error('가상 업체 없음'); return c; }
describe('기관 제출용 가상 자료 경계', () => {
  it('정확히 guest 경로만 별도 체험으로 분류한다', () => {
    expect(isInstitutionGuestPath('/guest')).toBe(true);
    expect(isInstitutionGuestPath('/guest/applications/demo-cafe')).toBe(true);
    expect(isInstitutionGuestPath('/admin/applications')).toBe(false);
    expect(isInstitutionGuestPath('/dashboard?guest=true')).toBe(false);
    expect(isInstitutionGuestPath('/guest-admin')).toBe(false);
  });
  it('서로 다른 가상 업체 네 곳의 데이터를 분리한다', () => {
    const clients = makeDemoClients();
    expect(clients).toHaveLength(4);
    expect(new Set(clients.map(c => c.id)).size).toBe(4);
    const m = metrics(firstClient().sales);
    expect(m.revenue).toBe(2_898_000);
    expect(m.grossProfit).toBe(1_883_700);
    expect(clients.find(c => c.id === 'demo-shop')?.sales).toEqual([]);
  });
  it('기관 보고서는 가상 자료 표시를 지우지 않는다', () => {
    const client = firstClient();
    const report = makeDemoReport(client, { ...initialDemoChange(client), comment: '수정 의견' });
    if (!report) throw new Error('보고서 없음');
    expect(buildClientReportText(report)).toContain('기관 제출용 가상 자료 · 실제 고객 자료 아님');
    expect(report.consultantComment).toContain('수정 의견');
  });
  it('확정 전에는 보고서를 제공하지 않는다', () => {
    const c = firstClient();
    expect(makeDemoReport(c, { ...initialDemoChange(c), confirmedAt: '' })).toBeNull();
    expect(makeDemoReport(c, { ...initialDemoChange(c), status: '분석 중' })).toBeNull();
  });
  it('저장 복원은 고정된 가상 업체만 허용한다', () => {
    const c = firstClient();
    const s = { ...initialDemoChange(c), comment: '기관용 코멘트' };
    const restored = readDemoChanges(JSON.stringify({ [c.id]: s, 'real-client-id': s }));
    expect(Object.keys(restored)).toEqual(['demo-cafe']);
    expect(restored['demo-cafe']?.comment).toBe('기관용 코멘트');
    expect(readDemoChanges('{broken')).toEqual({});
  });
  it('승인은 자료 요청 상태로 바꾸고 거부는 사유가 필요하다', () => {
    const c = firstClient();
    const s = initialDemoChange(c);
    expect(reviewDemo(s, 'approve').status).toBe('자료 요청');
    expect(() => reviewDemo(s, 'reject')).toThrow('거부 사유');
    expect(reviewDemo({ ...s, rejectionReason: '기관 체험 사유' }, 'reject').status).toBe('거부');
  });
  it('가상 진단은 두 고객 유형의 답변을 따로 제공한다', () => {
    const rows = makeDemoDiagnoses();
    expect(rows).toHaveLength(2);
    expect(rows[0]?.answers.customerType).toBe('예비창업자');
    expect(rows[1]?.answers.customerType).toBe('기존 자영업자');
    expect(rows[1]?.answers.branchAnswers['sales']).toContain('가상 음식점');
  });
});
