import { z } from "zod";

export const MAX_REPORT_PDF_BYTES = 20 * 1024 * 1024;
export const reportSourceSchema = z.object({ kind: z.enum(["client", "diagnosis"]), id: z.string().uuid() });
export type ReportSource = z.infer<typeof reportSourceSchema>;
export const revisedReportSchema = z.object({ name: z.string().min(1).max(200), path: z.string().min(1).max(400), size: z.number().int().min(1).max(MAX_REPORT_PDF_BYTES), uploadedAt: z.string().datetime() });
export function reportPdfProblem(name: string, size: number): string | null {
  if (!name.toLowerCase().endsWith(".pdf")) return "수정본은 PDF 파일로 올려 주세요.";
  if (size < 1) return "빈 파일은 올릴 수 없습니다.";
  if (size > MAX_REPORT_PDF_BYTES) return "PDF는 20MB 이하로 올려 주세요.";
  return null;
}
export function hasPdfHeader(bytes: Uint8Array): boolean {
  return bytes[0] === 37 && bytes[1] === 80 && bytes[2] === 68 && bytes[3] === 70 && bytes[4] === 45;
}