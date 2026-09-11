// MOCK DATA — Accountant mode period-close steps for the Transactions page.

import type { BankTransactionColumnId } from "../components/bank-account/bankTransactionColumns";
import type { BankAccountTransaction } from "./bankAccountsData";

export const ACCOUNTANT_MODE_STEP_IDS = [
  "complete-data",
  "review-transactions",
  "journals",
  "match-invoices",
  "balance-reconciliation",
] as const;

export type AccountantModeStepId = (typeof ACCOUNTANT_MODE_STEP_IDS)[number];

export type AccountantModeStepStatus = "not-started" | "in-progress" | "done";

export const ACCOUNTANT_MODE_STATUS_LABELS: Record<AccountantModeStepStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  done: "Done",
};

export type AccountantModeStep = {
  id: AccountantModeStepId;
  label: string;
  /** Columns the transactions table shows while this step is selected, in order. */
  columns: readonly BankTransactionColumnId[];
};

export const ACCOUNTANT_MODE_STEPS: readonly AccountantModeStep[] = [
  {
    id: "complete-data",
    label: "Complete transactions",
    // Steps 1 and 2 render in the client's own table format, so these columns
    // apply only where that format is the review list rather than the workflow.
    columns: ["date", "description", "amount", "attachments", "category", "actions"],
  },
  {
    id: "review-transactions",
    label: "Review transactions",
    columns: ["date", "description", "amount", "attachments", "category", "actions"],
  },
  {
    id: "journals",
    label: "Review journals",
    columns: ["date", "reference", "description", "user", "attachments", "amount", "actions"],
  },
  {
    id: "match-invoices",
    label: "Match invoices",
    // Matching happens in the Create / Match workflow table.
    columns: [
      "date",
      "description",
      "amount",
      "attachments",
      "matchOrCreate",
      "contact",
      "category",
      "vatRate",
      "actions",
    ],
  },
  {
    id: "balance-reconciliation",
    label: "Reconcile balances",
    columns: ["date", "description", "attachments", "amount", "reconcile", "actions"],
  },
];

/** Steps 1 and 2 follow the client's table format; the rest have their own. */
export function stepUsesClientTableFormat(stepId: AccountantModeStepId): boolean {
  return stepId === "complete-data" || stepId === "review-transactions";
}

/** Matching is the Create / Match workflow, whatever format the client uses. */
export function stepUsesWorkflowTable(stepId: AccountantModeStepId): boolean {
  return stepId === "match-invoices";
}

/** A transaction is matched once it has a document against it. */
export function isTransactionMatched(transaction: BankAccountTransaction): boolean {
  return Boolean(transaction.matchedInvoiceReference)
    || transaction.matchingStatus === "Full match";
}

/** The table format a client's books use — it decides what "complete" means. */
export type ClientTableFormat = "bank-transactions" | "match-invoices";

export function hasTransactionCategoryValue(category: string | undefined | null): boolean {
  return Boolean(category && category !== "Uncategorised");
}

function hasCategory(transaction: BankAccountTransaction) {
  return hasTransactionCategoryValue(transaction.category);
}

/**
 * Complete means every select the row shows has been set; incomplete means one
 * or more has not. The review list shows a category, the Create / Match
 * workflow shows contact, category and VAT rate — and a matched row shows none
 * of them, so there is nothing left to set.
 */
export function isTransactionDataComplete(
  transaction: BankAccountTransaction,
  format: ClientTableFormat = "match-invoices",
): boolean {
  if (format === "bank-transactions") return hasCategory(transaction);

  const mode =
    transaction.defaultProcessingMode
    ?? (transaction.matchingStatus === "Full match" ? "match" : "create");

  if (mode === "match") return true;

  return hasCategory(transaction) && Boolean(transaction.contact) && Boolean(transaction.vatRate);
}

export function getAccountantModeStep(id: AccountantModeStepId): AccountantModeStep {
  return ACCOUNTANT_MODE_STEPS.find((step) => step.id === id) ?? ACCOUNTANT_MODE_STEPS[0];
}

/**
 * Transactions each step is responsible for.
 *
 * PROTOTYPE: derived from the bank feed we already have — journals stand in for
 * entries the bookkeeper creates, matching for entries with a document to find.
 */
export function getAccountantModeStepTransactions(
  stepId: AccountantModeStepId,
  transactions: readonly BankAccountTransaction[],
): BankAccountTransaction[] {
  const inScope = transactions.filter((transaction) => transaction.status !== "excluded");

  if (stepId === "journals") {
    return inScope.filter((transaction) => transaction.defaultProcessingMode === "create");
  }

  // Completing data, reviewing and matching work the same list — everything
  // still waiting in the feed, whether or not its data is complete.
  if (stepUsesClientTableFormat(stepId) || stepUsesWorkflowTable(stepId)) {
    return inScope.filter((transaction) => transaction.status === "unprocessed");
  }

  return inScope;
}

/** Reviewed transaction ids, kept per step so each step is completed on its own. */
export type AccountantModeReviewedIds = Record<AccountantModeStepId, ReadonlySet<string>>;

/** How many rows each step starts with already reviewed, so no tab is empty. */
const SEEDED_REVIEWED_COUNT = 2;

export function createAccountantModeReviewedIds(
  transactions: readonly BankAccountTransaction[] = [],
): AccountantModeReviewedIds {
  return ACCOUNTANT_MODE_STEP_IDS.reduce((all, stepId) => {
    // Completing data already has a full Complete tab from the data itself.
    const seeded =
      stepId === "complete-data"
        ? []
        : getAccountantModeStepTransactions(stepId, transactions)
            .slice(0, SEEDED_REVIEWED_COUNT)
            .map((transaction) => transaction.id);

    return { ...all, [stepId]: new Set(seeded) };
  }, {} as AccountantModeReviewedIds);
}

/**
 * Completing transaction data is the same work as the Banking page, so it is
 * done when the row's data is complete. The other steps are done when the row
 * has been marked reviewed in that step.
 */
function isStepTransactionDone(
  stepId: AccountantModeStepId,
  transaction: BankAccountTransaction,
  reviewedIds: ReadonlySet<string>,
  format: ClientTableFormat,
): boolean {
  if (stepId === "match-invoices") {
    return isTransactionMatched(transaction) || reviewedIds.has(transaction.id);
  }

  // Completing data is done when the data is there, or when someone says so.
  if (stepId === "complete-data") {
    return isTransactionDataComplete(transaction, format) || reviewedIds.has(transaction.id);
  }

  return reviewedIds.has(transaction.id);
}

/**
 * Automatic step status — no one sets it by hand. Nothing reviewed yet is
 * "not started", every transaction in the step reviewed is "done".
 */
export function getAccountantModeStepStatus(
  stepId: AccountantModeStepId,
  transactions: readonly BankAccountTransaction[],
  reviewedIds: ReadonlySet<string> = new Set(),
  format: ClientTableFormat = "match-invoices",
): AccountantModeStepStatus {
  const stepTransactions = getAccountantModeStepTransactions(stepId, transactions);
  if (stepTransactions.length === 0) return "done";

  const doneCount = stepTransactions.filter((transaction) =>
    isStepTransactionDone(stepId, transaction, reviewedIds, format),
  ).length;

  if (doneCount === 0) return "not-started";
  if (doneCount === stepTransactions.length) return "done";
  return "in-progress";
}

export function getAccountantModeStepStatuses(
  transactions: readonly BankAccountTransaction[],
  reviewedIds: AccountantModeReviewedIds = createAccountantModeReviewedIds(),
  format: ClientTableFormat = "match-invoices",
): Record<AccountantModeStepId, AccountantModeStepStatus> {
  return ACCOUNTANT_MODE_STEP_IDS.reduce(
    (all, stepId) => ({
      ...all,
      [stepId]: getAccountantModeStepStatus(stepId, transactions, reviewedIds[stepId], format),
    }),
    {} as Record<AccountantModeStepId, AccountantModeStepStatus>,
  );
}

export type AccountantModeStepProgress = { done: number; total: number };

/** How far through a step the work is — the numbers behind its progress bar. */
export function getAccountantModeStepProgress(
  stepId: AccountantModeStepId,
  transactions: readonly BankAccountTransaction[],
  reviewedIds: ReadonlySet<string> = new Set(),
  format: ClientTableFormat = "match-invoices",
): AccountantModeStepProgress {
  const stepTransactions = getAccountantModeStepTransactions(stepId, transactions);

  return {
    done: stepTransactions.filter((transaction) =>
      isStepTransactionDone(stepId, transaction, reviewedIds, format),
    ).length,
    total: stepTransactions.length,
  };
}

export function getAccountantModeStepProgressAll(
  transactions: readonly BankAccountTransaction[],
  reviewedIds: AccountantModeReviewedIds = createAccountantModeReviewedIds(),
  format: ClientTableFormat = "match-invoices",
): Record<AccountantModeStepId, AccountantModeStepProgress> {
  return ACCOUNTANT_MODE_STEP_IDS.reduce(
    (all, stepId) => ({
      ...all,
      [stepId]: getAccountantModeStepProgress(stepId, transactions, reviewedIds[stepId], format),
    }),
    {} as Record<AccountantModeStepId, AccountantModeStepProgress>,
  );
}

/** True when the row counts as done for the step that is open. */
export function isAccountantModeTransactionReviewed(
  stepId: AccountantModeStepId,
  transaction: BankAccountTransaction,
  reviewedIds: ReadonlySet<string>,
  format: ClientTableFormat = "match-invoices",
): boolean {
  return isStepTransactionDone(stepId, transaction, reviewedIds, format);
}

/** What the two sides of a step's toggle are called. */
export function getAccountantModeStepToggleLabels(stepId: AccountantModeStepId) {
  if (stepId === "complete-data") return { outstanding: "Incomplete", done: "Complete" };
  if (stepId === "match-invoices") return { outstanding: "Not matched", done: "Matched" };
  return { outstanding: "Requires review", done: "Reviewed" };
}

/** The period is ready once every step is done. */
export function getPeriodStatus(
  statuses: Record<AccountantModeStepId, AccountantModeStepStatus>,
): "ready" | "needs-attention" {
  return ACCOUNTANT_MODE_STEP_IDS.every((stepId) => statuses[stepId] === "done")
    ? "ready"
    : "needs-attention";
}
