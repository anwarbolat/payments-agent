import { describe, expect, it } from "vitest";
import {
  BANK_ACTIVITY_RANGES,
  BANK_ACCOUNTS,
  COMBINED_BANK_ACCOUNT_ID,
  clearRememberedBankCategories,
  getBankCategoryConfidence,
  getBankBalanceHistory,
  getBankInvoiceReference,
  getCombinedBankAccount,
  getRememberedCategoryForMerchant,
  postBankTransaction,
  rememberBankCategorySuggestion,
  setBankTransactionStatus,
  suggestCategoryFromDescription,
  undoPostedBankTransaction,
  updateBankTransactions,
} from "./bankAccountsData";

describe("getBankBalanceHistory", () => {
  it("ends every activity range at the displayed current balance", () => {
    BANK_ACCOUNTS.forEach((account) => {
      BANK_ACTIVITY_RANGES.forEach((range) => {
        const history = getBankBalanceHistory(account, range.id);

        expect(history).toHaveLength(7);
        expect(history.at(-1)?.balance).toBe(account.balance);
        expect(history.every((point) => point.date.length > 0)).toBe(true);
      });
    });
  });
});

describe("postBankTransaction", () => {
  it("moves a transaction from pending to posted without mutating the source data", () => {
    const sourceTransactions = BANK_ACCOUNTS[0].transactions;
    const pendingTransaction = sourceTransactions.find(
      (transaction) => transaction.status === "unprocessed",
    )!;

    const updatedTransactions = postBankTransaction(
      sourceTransactions,
      pendingTransaction.id,
    );

    expect(updatedTransactions.find((transaction) => transaction.id === pendingTransaction.id))
      .toMatchObject({ status: "matched", matchingStatus: "Full match" });
    expect(sourceTransactions.find((transaction) => transaction.id === pendingTransaction.id)?.status)
      .toBe("unprocessed");
    expect(updatedTransactions.filter((transaction) => transaction.status === "unprocessed"))
      .toHaveLength(
        sourceTransactions.filter((transaction) => transaction.status === "unprocessed").length - 1,
      );
  });

  it("preserves saved bookkeeping values and can return the transaction to pending", () => {
    const sourceTransactions = BANK_ACCOUNTS[0].transactions;
    const pendingTransaction = sourceTransactions.find(
      (transaction) => transaction.status === "unprocessed",
    )!;
    const savedValues = {
      defaultProcessingMode: "create" as const,
      contact: "M&S",
      category: "Bank transfer",
      vatRate: "No VAT" as const,
    };

    const postedTransactions = postBankTransaction(
      sourceTransactions,
      pendingTransaction.id,
      savedValues,
    );
    const restoredTransactions = undoPostedBankTransaction(
      postedTransactions,
      pendingTransaction.id,
    );

    expect(postedTransactions.find((transaction) => transaction.id === pendingTransaction.id))
      .toMatchObject({ status: "matched", ...savedValues });
    expect(restoredTransactions.find((transaction) => transaction.id === pendingTransaction.id))
      .toMatchObject({ status: "unprocessed", ...savedValues });
  });
});

describe("setBankTransactionStatus", () => {
  it("updates only the selected transactions without mutating the source data", () => {
    const sourceTransactions = BANK_ACCOUNTS[0].transactions;
    const selectedIds = sourceTransactions.slice(0, 2).map(({ id }) => id);

    const updatedTransactions = setBankTransactionStatus(
      sourceTransactions,
      selectedIds,
      "excluded",
    );

    expect(updatedTransactions.filter(({ id }) => selectedIds.includes(id)))
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ id: selectedIds[0], status: "excluded" }),
        expect.objectContaining({ id: selectedIds[1], status: "excluded" }),
      ]));
    expect(updatedTransactions.at(2)).toEqual(sourceTransactions.at(2));
    expect(sourceTransactions[0].status).not.toBe("excluded");
  });
});

describe("updateBankTransactions", () => {
  it("applies shared accounting values only to selected transactions", () => {
    const sourceTransactions = BANK_ACCOUNTS[0].transactions;
    const selectedIds = sourceTransactions.slice(0, 2).map(({ id }) => id);

    const updatedTransactions = updateBankTransactions(
      sourceTransactions,
      selectedIds,
      {
        contact: "Booker Wholesale",
        category: "Raw materials",
        vatRate: "Standard 20%",
      },
    );

    selectedIds.forEach((transactionId) => {
      expect(updatedTransactions.find(({ id }) => id === transactionId)).toMatchObject({
        contact: "Booker Wholesale",
        category: "Raw materials",
        vatRate: "Standard 20%",
      });
    });
    expect(updatedTransactions.at(2)).toEqual(sourceTransactions.at(2));
    expect(sourceTransactions[0].contact).not.toBe("Booker Wholesale");
  });
});

describe("getBankCategoryConfidence", () => {
  it("prefills a confidence level and conversational explanation for every transaction", () => {
    clearRememberedBankCategories();
    const transactions = BANK_ACCOUNTS.flatMap((account) => account.transactions);
    const confidenceDetails = transactions.map(getBankCategoryConfidence);

    expect(confidenceDetails).toHaveLength(transactions.length);
    expect(new Set(confidenceDetails.map(({ level }) => level)))
      .toEqual(new Set(["High", "Medium", "Low"]));
    confidenceDetails.forEach(({ explanation }) => {
      expect(explanation.length).toBeGreaterThan(80);
    });
  });

  it("raises confidence when a merchant category was learned from a description", () => {
    clearRememberedBankCategories();
    rememberBankCategorySuggestion("Shell Fuel", "petrol for van deliveries", "Fuel");

    const shellTransaction = BANK_ACCOUNTS
      .flatMap((account) => account.transactions)
      .find((transaction) => transaction.merchantName === "Shell Fuel")!;

    expect(getBankCategoryConfidence(shellTransaction)).toMatchObject({
      level: "High",
    });
    expect(getBankCategoryConfidence(shellTransaction).explanation)
      .toContain("described a similar Shell Fuel transaction before");
  });

  it("keeps IKEA high confidence without changing its Create workflow", () => {
    clearRememberedBankCategories();
    const ikea = BANK_ACCOUNTS[0].transactions.find(
      (transaction) => transaction.id === "bar-4",
    )!;

    expect(getBankCategoryConfidence(ikea)).toMatchObject({
      level: "High",
    });
    expect(ikea).toMatchObject({
      defaultProcessingMode: "create",
      matchingStatus: "No match",
    });
  });
});

describe("suggestCategoryFromDescription", () => {
  it("maps plain-language spend descriptions to bookkeeping categories", () => {
    clearRememberedBankCategories();

    expect(suggestCategoryFromDescription("flour and sugar for this week’s baking", {
      amount: -86,
      merchantName: "Booker Wholesale",
    })).toEqual({ category: "Raw materials", fromMemory: false });

    expect(suggestCategoryFromDescription("team lunch for Saturday staff", {
      amount: -24,
      merchantName: "Costa Coffee",
    })).toEqual({ category: "Staff welfare", fromMemory: false });

    expect(suggestCategoryFromDescription("customer paying bakery invoice", {
      amount: 420,
      merchantName: "Harvest Kitchen",
    })).toEqual({ category: "Sales income", fromMemory: false });
  });

  it("remembers a description and reuses it next time", () => {
    clearRememberedBankCategories();
    rememberBankCategorySuggestion(
      "Amazon Business",
      "cake boxes for wedding orders",
      "Office supplies",
    );

    expect(getRememberedCategoryForMerchant("Amazon Business")).toBe("Office supplies");
    expect(suggestCategoryFromDescription("cake boxes for wedding orders", {
      amount: -40,
      merchantName: "Viking",
    })).toEqual({ category: "Office supplies", fromMemory: true });
  });
});

describe("getBankInvoiceReference", () => {
  it("returns a stable sales invoice reference for every seeded transaction", () => {
    BANK_ACCOUNTS.flatMap((account) => account.transactions).forEach((transaction) => {
      expect(getBankInvoiceReference(transaction)).toMatch(/^SI-\d{4}$/);
      expect(getBankInvoiceReference(transaction)).toBe(getBankInvoiceReference(transaction));
    });
  });
});

describe("getCombinedBankAccount", () => {
  it("keeps seven review items with Sage, five other logos, and one fallback", () => {
    const pending = getCombinedBankAccount().transactions.filter(
      (transaction) => transaction.status === "unprocessed",
    );

    expect(pending).toHaveLength(7);
    expect(pending.map((transaction) => transaction.merchantName))
      .toContain("Sage Business Cloud");
    expect(pending.filter((transaction) => transaction.merchantDomain)).toHaveLength(6);
    expect(pending.filter((transaction) => !transaction.merchantDomain)).toHaveLength(1);
  });

  it("merges every connected feed into one stream with summed balances", () => {
    const combined = getCombinedBankAccount();
    const expectedBalance = BANK_ACCOUNTS.reduce(
      (total, account) => total + account.balance,
      0,
    );
    const expectedPending = BANK_ACCOUNTS.flatMap((account) => account.transactions)
      .filter((transaction) => transaction.status === "unprocessed")
      .length;
    const expectedTransactionCount = BANK_ACCOUNTS.reduce(
      (total, account) => total + account.transactions.length,
      0,
    );

    expect(combined.id).toBe(COMBINED_BANK_ACCOUNT_ID);
    expect(combined.connectedAccountCount).toBe(BANK_ACCOUNTS.length);
    expect(combined.balance).toBeCloseTo(expectedBalance, 2);
    expect(combined.transactionCount).toBe(expectedPending);
    expect(combined.transactions).toHaveLength(expectedTransactionCount);
    expect(combined.transactions.every((transaction) => transaction.sourceAccountName)).toBe(true);
    expect(combined.balanceHistory).toHaveLength(7);
    expect(combined.balanceHistory.at(-1)?.balance).toBeCloseTo(expectedBalance, 2);
  });

  it("supports the same post and undo workflow as a single account", () => {
    const combined = getCombinedBankAccount();
    const pendingTransaction = combined.transactions.find(
      (transaction) => transaction.status === "unprocessed",
    )!;

    const posted = postBankTransaction(combined.transactions, pendingTransaction.id, {
      defaultProcessingMode: "create",
      contact: "Octopus Energy",
      category: "Utilities",
      vatRate: "Standard 20%",
    });
    const restored = undoPostedBankTransaction(posted, pendingTransaction.id);

    expect(posted.find((transaction) => transaction.id === pendingTransaction.id)?.status)
      .toBe("matched");
    expect(restored.find((transaction) => transaction.id === pendingTransaction.id)?.status)
      .toBe("unprocessed");
  });
});

describe("bank transaction processing defaults", () => {
  it("shows Canny Cakes third and keeps M&S and Octopus in Create mode", () => {
    const transactions = BANK_ACCOUNTS[0].transactions;

    expect(transactions.slice(0, 3).map((transaction) => transaction.id))
      .toEqual(["bar-1", "bar-2", "bar-3"]);
    expect(transactions
      .filter((transaction) => ["bar-1", "bar-2"].includes(transaction.id))
      .map((transaction) => transaction.defaultProcessingMode))
      .toEqual(["create", "create"]);
  });

  it("matches Canny Cakes and creates IKEA with an equipment suggestion", () => {
    const cannyCakes = BANK_ACCOUNTS[0].transactions.find(
      (transaction) => transaction.id === "bar-3",
    );
    const ikea = BANK_ACCOUNTS[0].transactions.find(
      (transaction) => transaction.id === "bar-4",
    );

    expect(cannyCakes).toMatchObject({
      defaultProcessingMode: "match",
      matchingStatus: "Full match",
      matchedInvoiceReference: "SI-2806",
      category: "Sales income",
    });
    expect(getBankInvoiceReference(cannyCakes!)).toBe("SI-2806");
    expect(ikea).toMatchObject({
      defaultProcessingMode: "create",
      matchingStatus: "No match",
      category: "Office equipment",
    });
  });
});
