import { describe, expect, it } from "vitest";
import { ACCOUNTANT_CLIENT_ADD_TO_FOLDER_LABEL, ACCOUNTANT_CLIENTS } from "./accountantClientsData";
import { ACCOUNTANT_PRACTICE_CLIENTS } from "./accountantPracticeClientsData";
import { ENTITY_LIST_PAGE_SIZE } from "./entityListPagesData";
import { getClientsPageConfig } from "./clientsPageData";

describe("clients page data", () => {
  it("uses the Invoices-style All / Clients / Prospects tabs", () => {
    const config = getClientsPageConfig();
    expect(config.title).toBe("All clients");
    expect(config.tabs.map((tab) => tab.id)).toEqual(["all", "clients", "prospects"]);
    expect(config.defaultTabId).toBe("all");
  });

  it("covers every practice client and prospect on the unfiltered list", () => {
    const config = getClientsPageConfig();
    expect(config.rows.map((row) => row.id)).toEqual(
      ACCOUNTANT_PRACTICE_CLIENTS.map((client) => client.id),
    );
    expect(config.rows.filter((row) => row.tabIds.includes("all")).length).toBeGreaterThan(
      ENTITY_LIST_PAGE_SIZE,
    );
    expect(config.rows.filter((row) => row.tabIds.includes("clients"))).toHaveLength(
      ACCOUNTANT_CLIENTS.length,
    );
    expect(config.rows.filter((row) => row.tabIds.includes("prospects"))).toHaveLength(4);
  });

  it("fills every table cell from the client-list content set", () => {
    const config = getClientsPageConfig();
    config.rows.forEach((row) => {
      config.columns.forEach((column) => {
        expect(row.cells[column.id]).toBeTypeOf("string");
        expect(row.cells[column.id].length).toBeGreaterThan(0);
      });
    });
  });

  it("opens sole-trader clients from the list and keeps accounting clients and prospects read-only", () => {
    const config = getClientsPageConfig();
    expect(config.rows.find((row) => row.id === "northbridge-design")?.clickable).toBe(true);
    expect(config.rows.find((row) => row.id === "brightwave-digital")?.clickable).toBe(true);
    expect(config.rows.find((row) => row.id === "rose-rye-bakery")?.clickable).toBe(false);
    expect(config.rows.filter((row) => row.tabIds.includes("prospects")).every((row) => !row.clickable)).toBe(
      true,
    );
  });

  it("lists Northbridge Design first on the All clients table", () => {
    const config = getClientsPageConfig();
    expect(config.rows[0]?.id).toBe("northbridge-design");
  });

  it("filters the list when opened from a Client summary view", () => {
    const config = getClientsPageConfig("critical");
    expect(config.rows).toHaveLength(3);
    expect(config.subtitle).toContain("Critical");
    expect(config.rows.every((row) => row.tabIds.includes("clients"))).toBe(true);
  });

  it("filters the list when a folder is selected in the Clients panel", () => {
    const config = getClientsPageConfig(undefined, "vat-clients");
    expect(config.title).toBe("VAT Clients");
    expect(config.subtitle).toContain("VAT Clients");
    expect(config.rows.map((row) => row.id)).toEqual([
      "rose-rye-bakery",
      "harbor-view",
      "finchley-motors",
    ]);
  });

  it("shows the client reference under the name instead of its own column", () => {
    const config = getClientsPageConfig();
    expect(config.columns.some((column) => column.id === "reference")).toBe(false);
    config.rows.forEach((row) => {
      expect(row.secondaryCells?.client).toMatch(/^[A-Z]{2}-\d{4}-[A-Z]$/);
    });
  });

  it("locks the Client column so table settings cannot hide it", () => {
    const config = getClientsPageConfig();
    expect(config.lockedColumnIds).toEqual(["client"]);
    expect(config.defaultHiddenColumnIds).toEqual(["products"]);
  });

  it("shows year end as day and month without a year", () => {
    const config = getClientsPageConfig();
    expect(config.columns.some((column) => column.id === "tags")).toBe(false);
    config.rows.forEach((row) => {
      expect(row.cells.yearEnd).toMatch(/^\d{2} [A-Z][a-z]{2}$/);
      expect(row.cells.yearEnd).not.toMatch(/\d{4}/);
    });
  });

  it("shows client type as Sole Trader or Accounting for practice clients", () => {
    const config = getClientsPageConfig();
    expect(config.columns.find((column) => column.id === "clientType")?.label).toBe("Client type");
    expect(config.rows.find((row) => row.id === "northbridge-design")?.cells.clientType).toBe(
      "Sole Trader",
    );
    expect(config.rows.find((row) => row.id === "rose-rye-bakery")?.cells.clientType).toBe(
      "Accounting",
    );
    expect(config.rows.find((row) => row.id === "brightwave-digital")?.cells.clientType).toBe(
      "Sole Trader",
    );
    expect(config.rows.find((row) => row.id === "oakwell-advisory-ltd")?.cells.clientType).toBe(
      "Accounting",
    );
    expect(config.rows.find((row) => row.id === "quay-street-studios-ltd")?.cells.clientType).toBe(
      "Sole Trader",
    );
  });

  it("uses Clients panel folders in the Folder column", () => {
    const config = getClientsPageConfig();
    expect(config.rows.find((row) => row.id === "rose-rye-bakery")?.cells.folder).toBe("VAT Clients");
    expect(config.rows.find((row) => row.id === "northbridge-design")?.cells.folder).toBe(
      "Personal Tax",
    );
    expect(config.rows.find((row) => row.id === "meridian-property")?.cells.folder).toBe(
      "No Client Portal",
    );

    const unfiled = config.rows.find((row) => row.id === "greenleaf-landscapes");
    expect(unfiled?.cells.folder).toBe(ACCOUNTANT_CLIENT_ADD_TO_FOLDER_LABEL);
    expect(unfiled?.linkCells?.folder).toMatch(/Greenleaf Landscapes Ltd/);

    const prospect = config.rows.find((row) => row.id === "oakwell-advisory-ltd");
    expect(prospect?.cells.folder).toBe(ACCOUNTANT_CLIENT_ADD_TO_FOLDER_LABEL);
    expect(prospect?.linkCells?.folder).toBeTruthy();
  });
});
