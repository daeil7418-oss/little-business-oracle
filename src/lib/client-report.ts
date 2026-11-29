import { latestInventory, metrics, won, type InventoryRow, type Sale } from "@/lib/business";
import { createTextPdfBlob } from "@/lib/briefing-package";
import { salesBackupRows, SALES_BACKUP_HEADERS } from "@/lib/sales-backup";
import type { AnalysisView } from "@/lib/clients";
import { CONSULTING_AREAS } from "@/lib/applications";

export type ReportArea = { view: AnalysisView | "startup-cost" | "bookkeeping"; label: string };
export function reportAreas(areas: string[]): ReportArea[] {
  return CONSULTING_AREAS.filter(area => areas.includes(area.label)).map(area => ({ view: area.id, label: area.label }));
}
export type ClientReport = {
  businessName: string;
  industry: string;
  confirmedAt: string;
  areas: { label: string; opinion: string }[];
  consultantComment: string;
  sales: Sale[];
  inventory: InventoryRow[];
};

/** Calculation-based editable drafts; unknown records stay unknown. */
export function defaultAnalysisOpinion(
  view: ReportArea["view"],
  sales: Sale[],
  inventory: InventoryRow[],
): string {
  if (view === "startup-cost") return "초기 투자비·보증금·권리금·고정비·예비자금: 기록 없음. 상담에서 받은 자료를 확인한 뒤 점검 의견을 작성해 주세요.";
  if (view === "bookkeeping") return "장부 정리 현황·수입 및 지출 기록 방법: 기록 없음. 제공된 장부와 증빙을 확인한 뒤 정리 방법을 작성해 주세요.";
  const m = metrics(sales);
  if (view === "inventory") {
    const stock = latestInventory(inventory);
    if (!stock.length)
      return "기록 없음. 재고 자료를 올리면 소진 예상일과 발주 추천량을 확인할 수 있습니다.";
    const risks = stock.filter((row) => row.daily > 0 && row.stock / row.daily <= 3).length;
    return `저장된 재고 ${stock.length}개 품목 중 재고 주의 품목은 ${risks}개입니다. 추천 발주량은 예측이므로 최소 발주 단위와 유통기한을 함께 확인해 주세요.`;
  }
  if (!sales.length) return "기록 없음. 매출 자료를 올리면 이 분야의 분석 의견을 만들 수 있습니다.";
  if (view === "sales") {
    const amounts = new Map<string, number>();
    for (const sale of sales.filter((row) => !row.cancelled)) {
      amounts.set(sale.product, (amounts.get(sale.product) ?? 0) + sale.amount);
    }
    const top = [...amounts].sort((a, b) => b[1] - a[1])[0];
    return `선택 기간 총매출은 ${won(m.revenue)}원입니다.${top ? ` 매출이 가장 높은 상품은 ${top[0]}이며 매출은 ${won(top[1])}원입니다.` : ""} 상품별 매출 비중과 기간별 흐름을 함께 살펴보세요.`;
  }
  if (view === "profit") {
    if (m.grossProfit === null || m.margin === null) {
      return `선택 기간 총매출은 ${won(m.revenue)}원입니다. 매출원가 기록이 없어 매출총이익과 수익률은 확인할 수 없습니다.`;
    }
    return `선택 기간 총매출은 ${won(m.revenue)}원, 매출총이익은 ${won(m.grossProfit)}원, 매출총이익률은 ${m.margin.toFixed(1)}%입니다. 영업비용은 제외된 값입니다.`;
  }
  return `선택 기간 거래는 ${won(m.transactions)}건이며 평균 객단가는 ${won(m.average)}원입니다. 고객 문의와 기기 오류는 기록 없음입니다.`;
}

export function buildClientReportText(report: ClientReport): string {
  const m = metrics(report.sales);
  const lines = [
    `업체명: ${report.businessName}`,
    `업종: ${report.industry || "기록 없음"}`,
    `확정일: ${report.confirmedAt.slice(0, 10)}`,
    "",
    "[경영 수치 요약]",
    `총매출: ${report.sales.length ? `${won(m.revenue)}원` : "기록 없음"}`,
    `거래 건수: ${report.sales.length ? `${won(m.transactions)}건` : "기록 없음"}`,
    `평균 객단가: ${report.sales.length ? `${won(m.average)}원` : "기록 없음"}`,
    `매출총이익: ${!report.sales.length || m.grossProfit === null ? "기록 없음" : `${won(m.grossProfit)}원`}`,
    `매출총이익률: ${!report.sales.length || m.margin === null ? "기록 없음" : `${m.margin.toFixed(1)}%`}`,
  ];
  for (const area of report.areas) {
    lines.push("", `[${area.label}]`, area.opinion || "기록 없음");
  }
  lines.push("", "[컨설턴트 코멘트]", report.consultantComment || "기록 없음");
  return lines.join("\n");
}

export async function createClientReportPdfBlob(report: ClientReport): Promise<Blob> {
  return createTextPdfBlob({
    title: `${report.businessName} 컨설팅 리포트`,
    subtitle: `더 위드 | 사장님나침반 · ${report.industry || "업종 기록 없음"} · 기준일 ${report.confirmedAt.slice(0, 10)}`,
    author: "더 위드 | 사장님나침반",
    content: buildClientReportText(report),
    subject: "확정된 분야별 분석과 컨설턴트 코멘트",
    notes: [
      "매출총이익과 수익률은 영업비용을 제외한 값입니다.",
      "원본 자료와 함께 검토한 뒤 사업 판단에 활용해 주세요.",
    ],
  });
}

export async function createClientReportExcelBlob(report: ClientReport): Promise<Blob> {
  const XLSX = await import("xlsx");
  const m = metrics(report.sales);
  const workbook = XLSX.utils.book_new();
  const summary = XLSX.utils.aoa_to_sheet([
    ["업체 리포트", report.businessName],
    ["업종", report.industry || "기록 없음"],
    ["확정일", report.confirmedAt.slice(0, 10)],
    ["총매출", m.revenue],
    ["거래 건수", m.transactions],
    ["평균 객단가", Math.round(m.average)],
    ["매출총이익", m.grossProfit ?? "기록 없음"],
    ["매출총이익률", m.margin === null ? "기록 없음" : `${m.margin.toFixed(1)}%`],
    ["컨설턴트 코멘트", report.consultantComment || "기록 없음"],
  ]);
  summary["!cols"] = [{ wch: 22 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(workbook, summary, "리포트 요약");
  const opinions = XLSX.utils.json_to_sheet(
    report.areas.map((area) => ({
      "전문 분석 분야": area.label,
      "확정된 분석 의견": area.opinion || "기록 없음",
    })),
  );
  opinions["!cols"] = [{ wch: 24 }, { wch: 100 }];
  XLSX.utils.book_append_sheet(workbook, opinions, "분야별 분석");
  const sales = XLSX.utils.json_to_sheet(salesBackupRows(report.sales), {
    header: [...SALES_BACKUP_HEADERS],
  });
  sales["!cols"] = [12, 12, 24, 10, 16, 12, 16, 10, 10].map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(workbook, sales, "매출 원자료");
  if (report.inventory.length) {
    const stock = XLSX.utils.json_to_sheet(
      latestInventory(report.inventory).map((row) => ({
        기준일: row.date,
        카테고리: row.category,
        상품명: row.name,
        현재재고: row.stock,
        단위: row.unit,
        일평균판매: row.daily,
        입고소요일: row.lead,
        안전재고: row.safety,
        입고예정: row.incoming,
        단위원가: row.unitCost ?? "",
      })),
    );
    stock["!cols"] = [12, 12, 24, 12, 10, 14, 14, 12, 12, 14].map((wch) => ({ wch }));
    XLSX.utils.book_append_sheet(workbook, stock, "재고 원자료");
  }
  const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx", compression: true });
  return new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export async function createClientReportWordBlob(report: ClientReport): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import("docx");
  const doc = new Document({
    creator: "더 위드 | 사장님나침반",
    title: `${report.businessName} 컨설팅 리포트`,
    styles: { default: { document: { run: { font: "맑은 고딕", size: 24 }, paragraph: { spacing: { after: 160, line: 360 } } } } },
    sections: [{ properties: {}, children: [
      new Paragraph({ text: `${report.businessName} 컨설팅 리포트`, heading: HeadingLevel.TITLE }),
      new Paragraph({ text: "더 위드 | 사장님나침반" }),
      ...buildClientReportText(report).split("\n").map(line => new Paragraph({
        children: [new TextRun({ text: line, bold: line.startsWith("[") })],
        ...(line.startsWith("[") ? { heading: HeadingLevel.HEADING_2 } : {}),
      })),
      new Paragraph({ text: "매출총이익과 수익률은 영업비용을 제외한 값입니다. 실제 자료와 함께 검토해 주세요." }),
    ] }],
  });
  return Packer.toBlob(doc);
}

export function clientReportFileName(report: ClientReport, extension: "pdf" | "xlsx" | "docx"): string {
  const safeName = report.businessName.replace(/[\\/:*?"<>|]/g, "_").slice(0, 50) || "업체";
  return `${safeName}_컨설팅_리포트_${report.confirmedAt.slice(0, 10)}.${extension}`;
}
