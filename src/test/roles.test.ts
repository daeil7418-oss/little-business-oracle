import { describe, expect, it } from "vitest";
import { canOpenView, homePath, visibleViews } from "@/lib/roles";

describe("operator and applicant menus", () => {
  it("operator sees business management and partner menus", () => {
    expect(visibleViews(true)).toHaveLength(10);
  });
  it("applicant sees only the three partner menus", () => {
    expect(visibleViews(false)).toEqual(["assistant", "lectures", "support"]);
  });
  it("applicant cannot open business management screens", () => {
    for (const v of ["dashboard", "sales", "inventory", "profit", "operations", "applications", "consulting"])
      expect(canOpenView(v, false)).toBe(false);
    expect(canOpenView("lectures", false)).toBe(true);
  });
  it("first page is dashboard for the operator and lectures for applicants", () => {
    expect(homePath(true)).toBe("/dashboard");
    expect(homePath(false)).toBe("/lectures");
  });
});
