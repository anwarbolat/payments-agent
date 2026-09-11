import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_CLIENTS,
  ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY,
  getAccountantClientNavigation,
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

  it("uses sole-trader navigation for Northbridge Design", () => {
    expect(getAccountantClientNavigation("northbridge-design")).toBe("sole-trader");
    expect(getAccountantClientNavigation("rose-rye-bakery")).toBe("new-product");
  });
});
