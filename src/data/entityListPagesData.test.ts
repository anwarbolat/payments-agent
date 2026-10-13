import { describe, expect, it } from "vitest";
import {
  CUSTOMERS_PAGE_CONFIG,
  EMPLOYEES_PAGE_CONFIG,
  ENTITY_LIST_PAGE_SIZE,
  EXPENSES_PAGE_CONFIG,
  SUPPLIERS_PAGE_CONFIG,
  getEntityListLockedColumnIds,
  getToggleableEntityListColumns,
  getVisibleEntityListColumns,
} from "./entityListPagesData";

const configs = [
  CUSTOMERS_PAGE_CONFIG,
  EXPENSES_PAGE_CONFIG,
  SUPPLIERS_PAGE_CONFIG,
  EMPLOYEES_PAGE_CONFIG,
];

describe("entity listing page data", () => {
  it("provides enough default rows to demonstrate pagination", () => {
    configs.forEach((config) => {
      if (config.ariaLabel === "Customers") {
        // Portfolio segments are work queues; pagination is exercised on other entity lists.
        return;
      }

      const defaultRows = config.rows.filter((row) =>
        row.tabIds.includes(config.defaultTabId),
      );

      expect(defaultRows.length).toBeGreaterThan(ENTITY_LIST_PAGE_SIZE);
    });
  });

  it("populates every tab and every configured table cell", () => {
    configs.forEach((config) => {
      config.tabs.forEach((tab) => {
        expect(config.rows.some((row) => row.tabIds.includes(tab.id))).toBe(true);
      });

      config.rows.forEach((row) => {
        config.columns.forEach((column) => {
          expect(row.cells[column.id]).toBeTypeOf("string");
          expect(row.cells[column.id].length).toBeGreaterThan(0);
        });
      });
    });
  });

  it("keeps row identifiers unique within each page", () => {
    configs.forEach((config) => {
      const ids = config.rows.map((row) => row.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  it("keeps the identity column visible when other columns are hidden", () => {
    const locked = getEntityListLockedColumnIds(CUSTOMERS_PAGE_CONFIG);
    expect(locked).toEqual(["customer"]);
    const visible = getVisibleEntityListColumns(
      CUSTOMERS_PAGE_CONFIG.columns,
      new Set(["contact", "outstanding"]),
      locked,
    );
    expect(visible.map((column) => column.id)).toEqual([
      "customer",
      "lastInvoice",
      "openInvoices",
      "totalSales",
    ]);
    expect(getToggleableEntityListColumns(CUSTOMERS_PAGE_CONFIG.columns, locked).map((column) => column.id)).not.toContain(
      "customer",
    );
  });
});
