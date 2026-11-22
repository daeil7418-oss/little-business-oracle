import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canOpenView, homePath, visibleViews } from "@/lib/roles";

describe("operator and applicant menus", () => {
  it("operator sees business management and partner menus", () => {
    expect(visibleViews(true)).toHaveLength(12);
  });
  it("applicant sees the five partner menus including result lookup", () => {
    expect(visibleViews(false)).toEqual([
      "assistant",
      "consultingApply",
      "applicationStatus",
      "lecturesApply",
      "support",
    ]);
  });
  it("applicant cannot open business management screens", () => {
    for (const v of [
      "dashboard",
      "sales",
      "inventory",
      "profit",
      "operations",
      "applications",
      "consulting",
    ])
      expect(canOpenView(v, false)).toBe(false);
    expect(canOpenView("consultingApply", false)).toBe(true);
  });
  it("first page is dashboard for the operator and lectures for applicants", () => {
    expect(homePath(true)).toBe("/dashboard");
    expect(homePath(false)).toBe("/consulting-apply");
  });
  it("grants operator access to both approved email accounts", () => {
    const migration = readFileSync("drizzle/migrations/0005_add_second_operator_email.sql", "utf8");
    expect(migration).toContain(
      "IF lower(NEW.email) IN ('daeil7418@gmail.com', 'wonhjteacher@gmail.com') THEN",
    );
    expect(migration).toContain("WHERE lower(email) = 'wonhjteacher@gmail.com'");
  });
});
