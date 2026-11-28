import { describe, expect, it } from "vitest";
import { applicationSchema, canProceedAreas, LECTURES, toggleArea } from "@/lib/applications";

describe("application rules", () => {
  it("accepts consulting applications without a preferred date or time", () => {
    const result = applicationSchema.safeParse({
      kind: "consulting",
      applicantType: "자영업자",
      name: "검증신청자",
      phone: "010-0000-7788",
      consent: true,
      areas: ["매출·상품 분석"],
      industry: "음식점",
      concern: "매출 분석 상담",
    });
    expect(result.success).toBe(true);
  });
  it("toggles areas on and off and needs at least one to continue", () => {
    let s = toggleArea([], "수익성 분석");
    s = toggleArea(s, "재고·발주 관리");
    expect(s).toEqual(["수익성 분석", "재고·발주 관리"]);
    expect(canProceedAreas(s)).toBe(true);
    expect(canProceedAreas(toggleArea(toggleArea(s, "수익성 분석"), "재고·발주 관리"))).toBe(false);
  });
  it("rejects an application without privacy consent", () => {
    const r = applicationSchema.safeParse({
      kind: "lecture",
      applicantType: "자영업자",
      name: "가",
      phone: "010-1234-5678",
      consent: false,
      lectureTitle: LECTURES[0].title,
    });
    expect(r.success).toBe(false);
  });
  it("requires a phone number", () => {
    const r = applicationSchema.safeParse({
      kind: "lecture",
      applicantType: "자영업자",
      name: "가",
      phone: "",
      consent: true,
      lectureTitle: LECTURES[0].title,
    });
    expect(r.success).toBe(false);
  });
  it("has two example lectures", () => expect(LECTURES).toHaveLength(2));
});

import { fileProblem } from "@/lib/applications";
describe("consulting file upload rules", () => {
  it("accepts sales excel, csv, pdf and photos", () => {
    for (const n of ["매출.xlsx", "a.xls", "b.csv", "c.pdf", "d.jpg", "e.PNG", "f.heic"])
      expect(fileProblem(n, 1000, 0)).toBeNull();
  });
  it("rejects other file types, files over 20MB, and an 11th file", () => {
    expect(fileProblem("a.exe", 1000, 0)).not.toBeNull();
    expect(fileProblem("a.pdf", 20 * 1024 * 1024 + 1, 0)).not.toBeNull();
    expect(fileProblem("a.pdf", 1000, 10)).not.toBeNull();
  });
});

import {
  canAnalyze,
  canReceiveMaterials,
  clientTabs,
  displayName,
  normalizeApplicationNumber,
  phoneLastFour,
  STATUS_MESSAGES,
} from "@/lib/clients";
describe("client businesses", () => {
  it("shows the business name, or the applicant name when none was given", () => {
    expect(displayName({ business_name: "행복분식", name: "김영희" })).toBe("행복분식");
    expect(displayName({ business_name: "", name: "김영희" })).toBe("김영희");
  });
  it("shows tabs only for the areas the client chose", () => {
    expect(clientTabs(["수익성 분석", "매출·상품 분석"]).map((t) => t.view)).toEqual([
      "sales",
      "profit",
    ]);
    expect(clientTabs([])).toEqual([]);
  });
  it("accepts applicant files only after approval and analysis only after receipt", () => {
    expect(canReceiveMaterials("승인 대기")).toBe(false);
    expect(canReceiveMaterials("자료 요청")).toBe(true);
    expect(canReceiveMaterials("자료 접수")).toBe(false);
    expect(canAnalyze("자료 요청")).toBe(false);
    expect(canAnalyze("자료 접수")).toBe(true);
    expect(canAnalyze("분석 중")).toBe(true);
    expect(canAnalyze("거부")).toBe(false);
  });
  it("shows only the requested public status messages", () => {
    expect(STATUS_MESSAGES["승인 대기"]).toBe("신청이 접수되었습니다. 확인 후 안내드릴게요.");
    expect(STATUS_MESSAGES["자료 접수"]).toBe("자료를 받았습니다. 컨설팅 항목을 분석 중입니다.");
    expect(STATUS_MESSAGES["리포트 준비 완료"]).toBe(
      "분석이 끝났습니다. 곧 결과를 전달해 드릴게요.",
    );
    expect(STATUS_MESSAGES["거부"]).toBe("신청이 반려되었습니다.");
  });
  it("normalizes lookup credentials without exposing the full phone number", () => {
    expect(normalizeApplicationNumber(" c-a1b2c3d4e5 ")).toBe("C-A1B2C3D4E5");
    expect(phoneLastFour("010-1234-5678")).toBe("5678");
    expect(phoneLastFour("01012345678")).toBe("5678");
  });
});

import { CONSULTING_AREAS } from "@/lib/applications";
describe("consulting area menu", () => {
  it("offers six areas, each with a one-line summary and three detailed points", () => {
    expect(CONSULTING_AREAS.map((a) => a.label)).toEqual([
      "매출·상품 분석",
      "재고·발주 관리",
      "수익성 분석",
      "고객·운영 관리",
      "초기 비용·창업/인수 점검",
      "장부·숫자 파악 기초",
    ]);
    for (const a of CONSULTING_AREAS) {
      expect(a.desc.length).toBeGreaterThan(20);
      expect(a.details).toHaveLength(3);
    }
  });
  it("accepts an application that selects all six areas", () => {
    const all = CONSULTING_AREAS.map((a) => a.label);
    const r = applicationSchema.safeParse({
      kind: "consulting",
      applicantType: "예비창업자",
      name: "여섯분야",
      phone: "010-1234-5678",
      consent: true,
      areas: all,
      industry: "음식점",
      concern: "전부 궁금해요",
    });
    expect(r.success).toBe(true);
  });
  it("rejects an area that is not on the menu", () => {
    const r = applicationSchema.safeParse({
      kind: "consulting",
      applicantType: "자영업자",
      name: "없는분야",
      phone: "010-1234-5678",
      consent: true,
      areas: ["없는 분야"],
      industry: "",
      concern: "",
    });
    expect(r.success).toBe(false);
  });
});
