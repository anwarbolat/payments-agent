import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_CLIENT_FOLDERS,
  ACCOUNTANT_CLIENT_FOLDERS_HEADING,
  ACCOUNTANT_CLIENTS,
  ACCOUNTANT_CLIENTS_ADD_LABEL,
  ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY,
  createNamedAccountantClientFolder,
  findAccountantClientFolder,
  getAccountantClientNavigation,
  getAccountantClientsInFolder,
  getUngroupedAccountantClients,
  isAccountantClientId,
  removeAccountantClientFolder,
  renameAccountantClientFolder,
} from "./accountantClientsData";

describe("accountant clients data", () => {
  it("provides realistic practice clients for the Accountant V2 nav", () => {
    expect(ACCOUNTANT_CLIENTS.length).toBeGreaterThanOrEqual(6);
    expect(ACCOUNTANT_CLIENTS.map((client) => client.name)).toContain("Rose & Rye Bakery Ltd");
    expect(new Set(ACCOUNTANT_CLIENTS.map((client) => client.id)).size).toBe(ACCOUNTANT_CLIENTS.length);
  });

  it("describes the starred clients empty state", () => {
    expect(ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY).toMatch(/star/i);
  });

  it("labels the panel folder section and add action", () => {
    expect(ACCOUNTANT_CLIENT_FOLDERS_HEADING).toBe("Folders");
    expect(ACCOUNTANT_CLIENTS_ADD_LABEL).toBe("Add folder");
  });

  it("provides user-created folders with known practice clients", () => {
    expect(ACCOUNTANT_CLIENT_FOLDERS.map((folder) => folder.name)).toEqual([
      "VAT Clients",
      "Personal Tax",
      "No Client Portal",
    ]);
    expect(new Set(ACCOUNTANT_CLIENT_FOLDERS.map((folder) => folder.id)).size).toBe(
      ACCOUNTANT_CLIENT_FOLDERS.length,
    );

    for (const folder of ACCOUNTANT_CLIENT_FOLDERS) {
      expect(folder.clientIds.length).toBeGreaterThan(0);
      expect(folder.clientIds.every(isAccountantClientId)).toBe(true);
      expect(getAccountantClientsInFolder(folder).map((client) => client.id)).toEqual([
        ...folder.clientIds,
      ]);
    }
  });

  it("keeps unfiled clients off the folder list", () => {
    expect(getUngroupedAccountantClients().map((client) => client.id)).toEqual([
      "greenleaf-landscapes",
    ]);
  });

  it("creates a named folder only when the name has content", () => {
    expect(createNamedAccountantClientFolder("user-folder-1", "   ")).toBeNull();
    expect(createNamedAccountantClientFolder("user-folder-1", " Payroll  ")).toEqual({
      id: "user-folder-1",
      name: "Payroll",
      clientIds: [],
    });
  });

  it("renames and removes folders without changing the others", () => {
    const renamed = renameAccountantClientFolder(ACCOUNTANT_CLIENT_FOLDERS, "vat-clients", " VAT work ");
    expect(renamed?.find((folder) => folder.id === "vat-clients")?.name).toBe("VAT work");
    expect(renamed?.find((folder) => folder.id === "personal-tax")?.name).toBe("Personal Tax");
    expect(renameAccountantClientFolder(ACCOUNTANT_CLIENT_FOLDERS, "vat-clients", "   ")).toBeNull();

    const remaining = removeAccountantClientFolder(ACCOUNTANT_CLIENT_FOLDERS, "personal-tax");
    expect(remaining.map((folder) => folder.id)).toEqual(["vat-clients", "no-client-portal"]);
  });

  it("finds the seed folder for an assigned client", () => {
    expect(findAccountantClientFolder("rose-rye-bakery")?.name).toBe("VAT Clients");
    expect(findAccountantClientFolder("greenleaf-landscapes")).toBeUndefined();
  });

  it("uses sole-trader navigation for Northbridge Design", () => {
    expect(getAccountantClientNavigation("northbridge-design")).toBe("sole-trader");
    expect(getAccountantClientNavigation("rose-rye-bakery")).toBe("new-product");
    expect(getAccountantClientNavigation("brightwave-digital")).toBe("sole-trader");
    expect(getAccountantClientNavigation("quay-street-studios-ltd")).toBe("sole-trader");
  });
});
