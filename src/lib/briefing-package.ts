import type { Sale } from "./business";
import type { SupportPreferences } from "./support-recommendations";
import { SALES_BACKUP_HEADERS, salesBackupRows } from "./sales-backup";

export type SharePackage = {
  blob: Blob;
  fileName: string;
};

export async function createSalesExcelBlob(sales: Sale[]): Promise<Blob> {
  const XLSX = await import("xlsx");
  const worksheet = XLSX.utils.json_to_sheet(salesBackupRows(sales), {
    header: [...SALES_BACKUP_HEADERS],
  });
  worksheet["!cols"] = [12, 12, 24, 10, 16, 12, 16, 10, 10].map((wch) => ({ wch }));
  for (let row = 2; row <= sales.length + 1; row += 1) {
    for (const column of ["E", "F", "G"]) {
      const cell = worksheet[`${column}${row}`];
      if (cell) cell.z = "#,##0;(#,##0);-";
    }
  }
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "매출");
  const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx", compression: true });
  return new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("PDF 글꼴을 읽지 못했습니다."));
    reader.readAsDataURL(blob);
  });
}

export async function createTextPdfBlob(options: {
  title: string;
  subtitle: string;
  content: string;
  subject: string;
  author?: string;
  notes?: string[];
}): Promise<Blob> {
  const [{ jsPDF }, fontResponse] = await Promise.all([
    import("jspdf"),
    fetch("/fonts/briefing-korean.ttf"),
  ]);
  if (!fontResponse.ok) throw new Error("PDF 글꼴을 불러오지 못했습니다.");
  const document = new jsPDF({ unit: "mm", format: "a4" });
  document.addFileToVFS("NanumGothic.ttf", await blobToBase64(await fontResponse.blob()));
  document.addFont("NanumGothic.ttf", "NanumGothic", "normal");
  document.setFont("NanumGothic", "normal");
  document.setProperties({
    title: options.title,
    author: options.author ?? "새빛온케어 AI 경영비서",
    subject: options.subject,
  });
  const margin = 17;
  const maxWidth = 210 - margin * 2;
  let y = 23;
  document.setFontSize(22);
  for (const titleLine of document.splitTextToSize(options.title, maxWidth) as string[]) {
    document.text(titleLine, margin, y);
    y += 10;
  }
  y += 2;
  document.setFontSize(11);
  document.text(options.subtitle, margin, y);
  y += 8;
  document.line(margin, y, 210 - margin, y);
  y += 10;

  const plain = options.content
    .replaceAll("**", "")
    .replaceAll("##", "")
    .replaceAll("℃", "도")
    .replaceAll("①", "1.")
    .replaceAll("②", "2.")
    .replaceAll("③", "3.")
    .replaceAll("④", "4.")
    .replaceAll("⑤", "5.");
  document.setFontSize(11);
  for (const paragraph of plain.split("\n")) {
    const lines = document.splitTextToSize(paragraph, maxWidth) as string[];
    for (const line of lines) {
      if (y > 274) {
        document.addPage();
        document.setFont("NanumGothic", "normal");
        document.setFontSize(11);
        y = 23;
      }
      if (line) document.text(line, margin, y);
      y += 7;
    }
    y += 3;
  }

  document.setFontSize(9);
  for (const note of options.notes ?? []) {
    if (y > 280) {
      document.addPage();
      document.setFont("NanumGothic", "normal");
      document.setFontSize(9);
      y = 23;
    }
    document.text(note, margin, y);
    y += 6;
  }
  return document.output("blob");
}

export async function createBriefingPdfBlob(options: {
  content: string;
  date: string;
  profile: SupportPreferences;
}): Promise<Blob> {
  return createTextPdfBlob({
    title: "오늘의 브리핑",
    subtitle: `새빛온케어 · ${options.profile.region} · ${options.profile.industry || "업종 기록 없음"} · ${options.date}`,
    content: options.content,
    subject: "오늘의 브리핑과 매출 자료",
    notes: [
      "매출총이익과 수익률은 영업비용을 제외한 값입니다.",
      "지원사업 접수 기간과 지원 금액은 공고 원문에서 다시 확인하세요.",
    ],
  });
}

export async function prepareBriefingPackage(options: {
  content: string;
  date: string;
  profile: SupportPreferences;
  sales: Sale[];
}): Promise<SharePackage> {
  const [{ default: JSZip }, pdf, excel] = await Promise.all([
    import("jszip"),
    createBriefingPdfBlob(options),
    createSalesExcelBlob(options.sales),
  ]);
  const zip = new JSZip();
  zip.file(`오늘의_브리핑_${options.date}.pdf`, pdf);
  zip.file(`매출_백업_${options.date}.xlsx`, excel);
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  return { blob, fileName: `오늘의_브리핑과_매출_${options.date}.zip` };
}
