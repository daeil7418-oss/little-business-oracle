import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import {
  defaultAnalysisOpinion,
  buildClientReportText,
  createClientReportExcelBlob,
  createClientReportWordBlob,
  type ClientReport,
} from "@/lib/client-report";
import { STATUSES } from "@/lib/clients";
import type { Sale } from "@/lib/business";

const sales: Sale[] = [
  {
    date: "2026-11-20",
    product: "돼지국밥",
    category: "식사",
    unit: "그릇",
    quantity: 10,
    amount: 100000,
    cost: 60000,
    transactions: 10,
    cancelled: false,
  },
];
const report: ClientReport = {
  businessName: "행복분식",
  industry: "음식점",
  confirmedAt: "2026-11-22T10:00:00.000Z",
  areas: [{ label: "매출·상품 분석", opinion: "돼지국밥 매출을 유지하세요." }],
  consultantComment: "다음 상담에서 점심 매출을 함께 확인합니다.",
  sales,
  inventory: [],
};

describe("client report rules", () => {
  it("keeps missing metrics unknown in consultation-only reports", () => {
    const text = buildClientReportText({ ...report, sales: [] });
    expect(text).toContain("총매출: 기록 없음");
    expect(text).toContain("매출총이익: 기록 없음");
    expect(text).not.toContain("총매출: 0원");
  });
  it("puts saved analysis and comment into a Word-editable DOCX", async () => {
    const blob = await createClientReportWordBlob(report);
    const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(reader.result as ArrayBuffer); reader.onerror = () => reject(reader.error); reader.readAsArrayBuffer(blob);
    });
    const { default: JSZip } = await import("jszip");
    const zip = await JSZip.loadAsync(bytes);
    const xml = await zip.file("word/document.xml")?.async("string");
    expect(xml).toContain("돼지국밥 매출을 유지하세요.");
    expect(xml).toContain("다음 상담에서 점심 매출을 함께 확인합니다.");
    expect(xml).toContain("행복분식");
  });
  it("uses the requested six application statuses", () => {
    expect(STATUSES).toEqual([
      "승인 대기",
      "자료 요청",
      "자료 접수",
      "분석 중",
      "리포트 준비 완료",
      "거부",
    ]);
  });
  it("builds a sales opinion from calculated values", () => {
    const opinion = defaultAnalysisOpinion("sales", sales, []);
    expect(opinion).toContain("총매출은 100,000원");
    expect(opinion).toContain("돼지국밥이며 매출은 100,000원");
  });
  it("reports missing sales without inventing values", () => {
    expect(defaultAnalysisOpinion("profit", [], [])).toContain("기록 없음");
    expect(defaultAnalysisOpinion("profit", [], [])).not.toContain("0원");
  });
  it("includes the confirmed area opinion and one consultant comment", () => {
    const text = buildClientReportText(report);
    expect(text).toContain("돼지국밥 매출을 유지하세요.");
    expect(text).toContain("다음 상담에서 점심 매출을 함께 확인합니다.");
    expect(text.match(/\[컨설턴트 코멘트\]/g)).toHaveLength(1);
  });
  it("writes the confirmed opinion and comment into the Excel report", async () => {
    const blob = await createClientReportExcelBlob(report);
    const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    const workbook = XLSX.read(bytes, { type: "array" });
    const opinions = XLSX.utils.sheet_to_json<(string | number)[]>(
      workbook.Sheets["분야별 분석"]!,
      { header: 1 },
    );
    const summary = XLSX.utils.sheet_to_json<(string | number)[]>(workbook.Sheets["리포트 요약"]!, {
      header: 1,
    });
    expect(opinions[1]?.[1]).toBe("돼지국밥 매출을 유지하세요.");
    expect(summary.find((row) => row[0] === "컨설턴트 코멘트")?.[1]).toBe(
      "다음 상담에서 점심 매출을 함께 확인합니다.",
    );
  });
});
