export function openPdfForPrint(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const tab = window.open(url, '_blank');
  if (!tab) { URL.revokeObjectURL(url); throw new Error('새 창이 차단되었습니다. PDF를 내려받아 열고 인쇄해 주세요.'); }
  tab.addEventListener('load', () => { try { tab.print(); } catch { /* Native PDF viewer offers printing. */ } }, { once: true });
  setTimeout(() => URL.revokeObjectURL(url), 120_000);
}
