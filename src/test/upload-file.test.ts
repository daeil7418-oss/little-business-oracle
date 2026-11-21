import { describe, expect, it } from "vitest";
import { MAX_SPREADSHEET_FILE_SIZE, spreadsheetFileError } from "@/lib/sales-storage";

describe("spreadsheet upload rules", () => {
  it("rejects files larger than 10MB", () => {
    expect(spreadsheetFileError("sales.xlsx", MAX_SPREADSHEET_FILE_SIZE + 1)).toBe(
      "파일은 10MB 이하만 업로드할 수 있습니다.",
    );
    expect(spreadsheetFileError("sales.xlsx", MAX_SPREADSHEET_FILE_SIZE)).toBeNull();
  });

  it("accepts only Excel and CSV file extensions", () => {
    expect(spreadsheetFileError("sales.txt", 100)).toBe(
      "엑셀 또는 CSV 파일만 업로드할 수 있습니다.",
    );
    expect(spreadsheetFileError("sales.XLSX", 100)).toBeNull();
    expect(spreadsheetFileError("sales.csv", 100)).toBeNull();
  });
});
