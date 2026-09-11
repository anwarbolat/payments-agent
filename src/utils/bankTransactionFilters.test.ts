import { describe, expect, it } from "vitest";
import type { BankAccountTransaction } from "../data/bankAccountsData";
import {
  cloneBankTransactionFilters,
  countActiveBankTransactionFilters,
  createEmptyBankTransactionFilters,
  transactionMatchesBankFilters,
} from "./bankTransactionFilters";

const transaction: BankAccountTransaction = {
  id: "filter-test-transaction",
  date: "05 Aug 26",
  description: "Packaging order",
  merchantName: "Packaging Hub Ltd",
  merchantType: "Supplier",
  amount: -125.5,
  status: "unprocessed",
  defaultProcessingMode: "create",
  category: "Raw materials",
  matchingStatus: "Partial match",
  contact: "Packaging Hub Ltd",
  vatRate: "Standard 20%",
};

describe("bank transaction filters", () => {
  it("filters by bank account when one is selected", () => {
    const filters = {
      ...createEmptyBankTransactionFilters(),
      bankAccountId: "barclays-current",
    };

    expect(transactionMatchesBankFilters({
      ...transaction,
      sourceAccountName: "Barclays Business Current",
    }, filters)).toBe(true);
    expect(transactionMatchesBankFilters({
      ...transaction,
      sourceAccountName: "Starling Business",
    }, filters)).toBe(false);
  });

  it("combines date, direction, absolute amount, and status sections", () => {
    const filters = {
      ...createEmptyBankTransactionFilters(),
      dateFrom: "04/08/2026",
      dateTo: "05/08/2026",
      direction: "out" as const,
      amountMin: "100.00",
      amountMax: "150.00",
      statuses: new Set(["matched" as const]),
    };

    expect(transactionMatchesBankFilters(transaction, filters)).toBe(true);
    expect(transactionMatchesBankFilters(transaction, {
      ...filters,
      direction: "in",
    })).toBe(false);
  });

  it("uses the absolute transaction amount for range comparisons", () => {
    const filters = {
      ...createEmptyBankTransactionFilters(),
      amountMax: "125.49",
    };

    expect(transactionMatchesBankFilters(transaction, filters)).toBe(false);
  });

  it("matches any checked status within the status section", () => {
    const filters = {
      ...createEmptyBankTransactionFilters(),
      statuses: new Set(["uncategorised", "categorised"] as const),
    };

    expect(transactionMatchesBankFilters(transaction, filters)).toBe(true);
  });

  it("counts active sections and clones status selection", () => {
    const filters = {
      ...createEmptyBankTransactionFilters(),
      dateFrom: "01/08/2026",
      direction: "out" as const,
      statuses: new Set(["categorised" as const]),
    };
    const clone = cloneBankTransactionFilters(filters);

    expect(countActiveBankTransactionFilters(filters)).toBe(3);
    expect(countActiveBankTransactionFilters({
      ...createEmptyBankTransactionFilters(),
      bankAccountId: "barclays-current",
    })).toBe(1);
    expect(clone.statuses).not.toBe(filters.statuses);
    expect(clone.statuses).toEqual(filters.statuses);
  });
});
