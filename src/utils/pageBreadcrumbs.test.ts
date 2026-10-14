import { describe, expect, it } from "vitest";
import { resolvePageBreadcrumbs } from "./pageBreadcrumbs";

describe("resolvePageBreadcrumbs", () => {
  it("shows only the parent link on customer detail", () => {
    expect(resolvePageBreadcrumbs("/customers/cus-01")).toEqual([
      { label: "Customers", to: "/customers" },
    ]);
  });

  it("shows Customers and the customer record on the full activity route", () => {
    expect(resolvePageBreadcrumbs("/customers/cus-01/activity")).toEqual([
      { label: "Customers", to: "/customers" },
      { label: "Canny Cakes Ltd", to: "/customers/cus-01" },
    ]);
  });

  it("shows only the parent link on nested create and invoice routes", () => {
    expect(resolvePageBreadcrumbs("/invoices/new")).toEqual([
      { label: "Invoices", to: "/invoices" },
    ]);
    expect(resolvePageBreadcrumbs("/customers/new")).toEqual([
      { label: "Customers", to: "/customers" },
    ]);
  });

  it("returns null on invoice detail — the page header owns breadcrumbs", () => {
    expect(resolvePageBreadcrumbs("/invoices/si-2847")).toBeNull();
  });

  it("returns null for top-level list pages", () => {
    expect(resolvePageBreadcrumbs("/customers")).toBeNull();
    expect(resolvePageBreadcrumbs("/invoices")).toBeNull();
  });

  it("shows Home as the parent on the work queue route", () => {
    expect(resolvePageBreadcrumbs("/feed")).toEqual([{ label: "Home", to: "/" }]);
  });

  it("shows Home and Business Feed on task detail routes", () => {
    expect(resolvePageBreadcrumbs("/feed/tasks/mtd-income-tax-quarterly-update")).toEqual([
      { label: "Home", to: "/" },
      { label: "Business Feed", to: "/feed" },
    ]);
  });

  it("returns null for Taxes section routes", () => {
    expect(resolvePageBreadcrumbs("/tax")).toBeNull();
    expect(resolvePageBreadcrumbs("/tax/income-tax")).toBeNull();
    expect(resolvePageBreadcrumbs("/tax/cis")).toBeNull();
  });
});
