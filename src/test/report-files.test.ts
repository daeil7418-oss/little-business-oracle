import { describe, expect, it } from "vitest";
import { hasPdfHeader, reportPdfProblem, revisedReportSchema } from "@/lib/report-files";
describe("private revised report files", () => {
  it("accepts only a nonempty PDF up to the existing 20MB limit", () => {
    expect(reportPdfProblem("수정본.PDF", 20 * 1024 * 1024)).toBeNull();
    expect(reportPdfProblem("a.docx", 100)).not.toBeNull();
    expect(reportPdfProblem("a.pdf", 0)).not.toBeNull();
    expect(reportPdfProblem("a.pdf", 20 * 1024 * 1024 + 1)).not.toBeNull();
  });
  it("checks actual PDF bytes instead of trusting a filename", () => {
    expect(hasPdfHeader(new TextEncoder().encode("%PDF-1.7"))).toBe(true);
    expect(hasPdfHeader(new TextEncoder().encode("not a PDF"))).toBe(false);
    expect(hasPdfHeader(new Uint8Array())).toBe(false);
  });
  it("requires saved name, path, size and upload date metadata", () => {
    expect(revisedReportSchema.safeParse({ name: "수정본.pdf", path: "reports/client/file.pdf", size: 100, uploadedAt: "2026-11-28T06:00:00.000Z" }).success).toBe(true);
    expect(revisedReportSchema.safeParse({ name: "수정본.pdf" }).success).toBe(false);
  });
});