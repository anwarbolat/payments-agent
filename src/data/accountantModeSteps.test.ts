import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_MODE_STEPS,
  createAccountantModeReviewedIds,
  getAccountantModeStepToggleLabels,
  isTransactionDataComplete,
  getAccountantModeStepStatus,
  getAccountantModeStepStatuses,
  getAccountantModeStepTransactions,
} from "./accountantModeSteps";
import type { BankAccountTransaction } from "./bankAccountsData";

function transaction(
  id: string,
  overrides: Partial<BankAccountTransaction> = {},
): BankAccountTransaction {
  return {
    id,
    date: "09 Sep 26",
    description: "Card payment",
    merchantName: `Merchant ${id}`,
    merchantType: "Supplies",
    amount: -10,
    status: "unprocessed",
    defaultProcessingMode: "match",
    ...overrides,
  };
}

describe("accountant mode steps", () => {
  it("lists the period-close steps in order", () => {
    expect(ACCOUNTANT_MODE_STEPS.map((step) => step.label)).toEqual([
      "Complete transactions",
      "Review transactions",
      "Review journals",
      "Match invoices",
      "Reconcile balances",
    ]);
  });

  it("counts matching as done once a document is against the row", () => {
    const matched = transaction("a", { matchedInvoiceReference: "SI-2806" });
    const unmatched = transaction("b", { matchingStatus: "No match" });

    expect(getAccountantModeStepStatus("match-invoices", [matched], new Set())).toBe("done");
    expect(getAccountantModeStepStatus("match-invoices", [unmatched], new Set())).toBe(
      "not-started",
    );
  });

  it("names each step's two sides", () => {
    expect(getAccountantModeStepToggleLabels("complete-data")).toEqual({
      outstanding: "Incomplete",
      done: "Complete",
    });
    expect(getAccountantModeStepToggleLabels("match-invoices")).toEqual({
      outstanding: "Not matched",
      done: "Matched",
    });
    expect(getAccountantModeStepToggleLabels("review-transactions")).toEqual({
      outstanding: "Requires review",
      done: "Reviewed",
    });
  });

  it("gives each step the columns its table shows", () => {
    const columnsById = Object.fromEntries(
      ACCOUNTANT_MODE_STEPS.map((step) => [step.id, step.columns]),
    );

    // Steps 1 and 2 share the review-list format.
    expect(columnsById["complete-data"]).toEqual(columnsById["review-transactions"]);
    expect(columnsById["review-transactions"]).toEqual([
      "date",
      "description",
      "amount",
      "attachments",
      "category",
      "actions",
    ]);
    expect(columnsById.journals).toEqual([
      "date",
      "reference",
      "description",
      "user",
      "attachments",
      "amount",
      "actions",
    ]);
    expect(columnsById["balance-reconciliation"]).toEqual([
      "date",
      "description",
      "attachments",
      "amount",
      "reconcile",
      "actions",
    ]);
  });

  it("keeps journals to the entries the bookkeeper creates", () => {
    const rows = [
      transaction("a", { defaultProcessingMode: "create" }),
      transaction("b", { defaultProcessingMode: "match" }),
      transaction("c", { status: "excluded", defaultProcessingMode: "create" }),
    ];

    expect(getAccountantModeStepTransactions("journals", rows).map((row) => row.id)).toEqual(["a"]);
    // Excluded transactions are nobody's work.
    expect(
      getAccountantModeStepTransactions("review-transactions", rows).map((row) => row.id),
    ).toEqual(["a", "b"]);
  });

  it("moves a step's status on its own as rows are marked reviewed", () => {
    const rows = [transaction("a"), transaction("b")];

    expect(getAccountantModeStepStatus("review-transactions", rows, new Set())).toBe("not-started");
    expect(getAccountantModeStepStatus("review-transactions", rows, new Set(["a"]))).toBe(
      "in-progress",
    );
    expect(getAccountantModeStepStatus("review-transactions", rows, new Set(["a", "b"]))).toBe(
      "done",
    );
  });

  it("gives steps 1 and 2 the same rows — the feed still waiting", () => {
    const rows = [
      transaction("a"),
      transaction("b", { status: "matched" }),
      transaction("c", { status: "excluded" }),
    ];

    expect(getAccountantModeStepTransactions("complete-data", rows).map((r) => r.id)).toEqual([
      "a",
    ]);
    expect(
      getAccountantModeStepTransactions("review-transactions", rows).map((r) => r.id),
    ).toEqual(["a"]);
  });

  it("works the same list as Banking, and is done when the data is there", () => {
    const complete = transaction("a", {
      defaultProcessingMode: "create",
      contact: "M&S",
      category: "Utilities",
      vatRate: "Standard 20%",
    });
    const incomplete = transaction("b", { defaultProcessingMode: "create", contact: undefined });

    // Same rows as the Banking page, not a filtered subset.
    expect(
      getAccountantModeStepTransactions("complete-data", [complete, incomplete]).map(
        (row) => row.id,
      ),
    ).toEqual(["a", "b"]);


    // No sign-off needed — the data itself says whether the step is done.
    expect(
      getAccountantModeStepStatus("complete-data", [complete], new Set(), "match-invoices"),
    ).toBe("done");
    expect(
      getAccountantModeStepStatus("complete-data", [incomplete], new Set(), "match-invoices"),
    ).toBe("not-started");
    expect(
      getAccountantModeStepStatus(
        "complete-data",
        [complete, incomplete],
        new Set(),
        "match-invoices",
      ),
    ).toBe("in-progress");
  });

  it("asks for less on the review list than on the Create / Match workflow", () => {
    // Category only, and no contact or VAT rate.
    const categorised = transaction("a", {
      defaultProcessingMode: "create",
      category: "Utilities",
    });

    expect(isTransactionDataComplete(categorised, "bank-transactions")).toBe(true);
    expect(isTransactionDataComplete(categorised, "match-invoices")).toBe(false);

    // A matched row shows no selects, so there is nothing left to set.
    const matched = transaction("b", {
      defaultProcessingMode: "match",
      category: undefined,
      contact: undefined,
      vatRate: undefined,
    });

    expect(isTransactionDataComplete(matched, "match-invoices")).toBe(true);
  });

  it("counts a step with nothing to do as done", () => {
    expect(getAccountantModeStepStatus("journals", [transaction("a")], new Set())).toBe("done");
  });

  it("signs each step off separately", () => {
    const rows = [
      transaction("a", { defaultProcessingMode: "create" }),
      transaction("b", { defaultProcessingMode: "match" }),
    ];
    const reviewed = createAccountantModeReviewedIds();
    const statuses = getAccountantModeStepStatuses(rows, {
      ...reviewed,
      // Finishing the transaction review leaves the other steps to do.
      "review-transactions": new Set(["a", "b"]),
    });

    expect(statuses["review-transactions"]).toBe("done");
    expect(statuses.journals).toBe("not-started");
    expect(statuses["balance-reconciliation"]).toBe("not-started");
  });
});
