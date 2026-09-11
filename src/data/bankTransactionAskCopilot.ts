// MOCK DATA — replace with real API responses
/**
 * Builds a Copilot chat + bank-review canvas seed from a pending bank transaction.
 * Used when Banking → Ask Copilot opens the Business feed chat for one line.
 */

import type { CopilotChatSeededState } from "../components/copilot-sidebar/types";
import { formatClockTime } from "../utils/mockDates";
import type { CopilotMessage } from "../components/copilot-sidebar/types";
import {
  bankTransactionStatusLabel,
  formatBankAmount,
  getBankCategoryConfidence,
  SUGGEST_CATEGORY_OPTION_LABEL,
  type BankAccountTransaction,
} from "./bankAccountsData";
import { getLedgerAccountLabel } from "./ledgerAccountsData";
import {
  getCopilotFindMatchCandidates,
  type BankMatchRecordType,
  type BankTransactionMatchCandidate,
} from "./bankTransactionMatchesData";
import type {
  BankReviewCanvasData,
  BankReviewFact,
} from "./bankReviewWorkflowData";

export const FIND_MATCHES_LABEL = "Find matches";
export const FIND_MATCHES_DEFAULT_COUNT = 3;

export const SPLIT_TRANSACTION_LABEL = "Split transaction";
export const SUGGEST_A_LEDGER_ACCOUNT_LABEL = "Suggest a ledger account";
export const CREATE_TRANSACTION_FOR_DIFFERENCE_LABEL =
  "Create a transaction for the difference";

export { SUGGEST_CATEGORY_OPTION_LABEL };

const COPILOT_SPEAKER = { id: "copilot", name: "Copilot" } as const;

function statusToneForTransaction(
  transaction: BankAccountTransaction,
): "neutral" | "warning" | "negative" | "positive" {
  if (transaction.matchingStatus === "Full match") {
    return "positive";
  }
  if (transaction.matchingStatus === "Partial match") {
    return "warning";
  }
  if (transaction.status === "unprocessed") {
    return "warning";
  }
  return "neutral";
}

function buildFocusFacts(
  transaction: BankAccountTransaction,
  confidence: ReturnType<typeof getBankCategoryConfidence>,
): BankReviewFact[] {
  const facts: BankReviewFact[] = [
    { label: "Merchant type", value: transaction.merchantType },
    {
      label: "Suggested category",
      value: transaction.category ?? "Uncategorised",
    },
    {
      label: "Copilot confidence",
      value: `${confidence.level} confidence`,
    },
  ];

  if (transaction.contact) {
    facts.push({ label: "Contact", value: transaction.contact });
  }
  if (transaction.matchingStatus) {
    facts.push({ label: "Match status", value: transaction.matchingStatus });
  }
  if (transaction.vatRate) {
    facts.push({ label: "VAT rate", value: transaction.vatRate });
  }
  if (transaction.sourceAccountName) {
    facts.push({ label: "Account", value: transaction.sourceAccountName });
  }

  return facts;
}

/** Follow-up chips for a single-transaction Ask Copilot thread. */
export function getAskBankTransactionFollowUpActions(
  transaction: BankAccountTransaction | undefined,
  usesLedgerAccounts: boolean,
): readonly string[] {
  const actions: string[] = [FIND_MATCHES_LABEL, SPLIT_TRANSACTION_LABEL];

  if (!transaction?.category?.trim()) {
    actions.push(
      usesLedgerAccounts
        ? SUGGEST_A_LEDGER_ACCOUNT_LABEL
        : SUGGEST_CATEGORY_OPTION_LABEL,
    );
  }

  return actions;
}

/** Canvas payload focused on the transaction the user asked about. */
export function buildBankTransactionAskCanvas(
  transaction: BankAccountTransaction,
  options?: { usesLedgerAccounts?: boolean },
): BankReviewCanvasData {
  const accountMeta = transaction.sourceAccountName
    ? ` · ${transaction.sourceAccountName}`
    : "";
  const confidence = getBankCategoryConfidence(transaction);

  return {
    summary:
      "This is the bank line you asked about. Review the details on the canvas, then tell me how you’d like to code, match, or adjust it.",
    usesLedgerAccounts: options?.usesLedgerAccounts,
    focus: {
      title: transaction.description,
      transaction,
      amount: formatBankAmount(transaction.amount),
      meta: `${transaction.date}${accountMeta}`,
      status: bankTransactionStatusLabel(transaction.status),
      statusTone: statusToneForTransaction(transaction),
      facts: buildFocusFacts(transaction, confidence),
      note: confidence.explanation,
    },
  };
}

function pluraliseRecordType(recordType: BankMatchRecordType, count: number) {
  if (count === 1) {
    return `1 ${recordType.toLowerCase()}`;
  }

  switch (recordType) {
    case "Credit note":
      return `${count} credit notes`;
    case "Purchase invoice":
      return `${count} purchase invoices`;
    case "Sales invoice":
      return `${count} sales invoices`;
    case "Bank transaction":
      return `${count} bank transactions`;
  }
}

export type CopilotMatchTotals = {
  bankAmountGbp: number;
  selectedTotalGbp: number;
  /** Positive when the bank line exceeds selected records; negative when selected exceeds the bank line */
  differenceGbp: number;
};

export function calculateCopilotMatchTotals(
  source: BankAccountTransaction,
  selectedMatches: readonly BankTransactionMatchCandidate[],
): CopilotMatchTotals {
  const bankAmountGbp = Math.abs(source.amount);
  const selectedTotalGbp = selectedMatches.reduce((total, candidate) => {
    const value = candidate.outstandingGbp;
    return total + (candidate.recordType === "Credit note" ? -value : value);
  }, 0);

  return {
    bankAmountGbp,
    selectedTotalGbp,
    differenceGbp: bankAmountGbp - selectedTotalGbp,
  };
}

function describeSelectedMatchRecord(match: BankTransactionMatchCandidate) {
  return `${match.reference} · ${formatBankAmount(match.outstandingGbp)} · ${match.date} (${match.recordType})`;
}

function buildMatchedFocus(
  source: BankAccountTransaction,
  selectedMatches: readonly BankTransactionMatchCandidate[],
  options?: { usesLedgerAccounts?: boolean },
): NonNullable<BankReviewCanvasData["focus"]> {
  const base = buildBankTransactionAskCanvas(source, options).focus!;
  const matchedToDetail = selectedMatches.map(describeSelectedMatchRecord).join("; ");

  return {
    ...base,
    status: "Matched",
    statusTone: "positive",
    facts: [
      { label: "Match status", value: "Matched" },
      { label: "Matched to", value: matchedToDetail },
      ...base.facts.filter((fact) => fact.label !== "Match status"),
    ],
    note: "This transaction has moved to Posted in Banking.",
  };
}

function describeMatchRecordBreakdown(
  matches: readonly BankTransactionMatchCandidate[],
) {
  const counts = new Map<BankMatchRecordType, number>();

  for (const match of matches) {
    counts.set(match.recordType, (counts.get(match.recordType) ?? 0) + 1);
  }

  const parts = [...counts.entries()].map(([recordType, count]) =>
    pluraliseRecordType(recordType, count));

  if (parts.length <= 1) {
    return parts[0] ?? "";
  }

  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/**
 * PROTOTYPE: Copilot-only suggested records for Find matches — never written to Banking.
 * Reuses the same candidate shape as the Banking match workspace.
 */
export function buildCopilotMatchContextItems(
  source: BankAccountTransaction,
): BankTransactionMatchCandidate[] {
  return getCopilotFindMatchCandidates(source);
}

type MatchConfirmationOutcome = "full" | "under" | "over";

function matchConfirmationOutcome(totals: CopilotMatchTotals): MatchConfirmationOutcome {
  if (Math.abs(totals.differenceGbp) < 0.005) {
    return "full";
  }
  return totals.differenceGbp > 0 ? "under" : "over";
}

/** Copilot turn after the user submits selected match records from Find matches. */
export function buildMatchConfirmationAssistantMessage(
  source: BankAccountTransaction,
  selectedMatches: readonly BankTransactionMatchCandidate[],
  options?: { usesLedgerAccounts?: boolean },
): Omit<CopilotMessage, "role"> {
  const amount = formatBankAmount(source.amount);
  const focusCanvas = buildBankTransactionAskCanvas(source, options);
  const now = new Date();
  const cardTimestamp = formatClockTime(now.getHours(), now.getMinutes());
  const totals = calculateCopilotMatchTotals(source, selectedMatches);
  const outcome = matchConfirmationOutcome(totals);
  const selectedLines = selectedMatches.map(
    (match) => `• ${describeSelectedMatchRecord(match)}`,
  );
  const remainingAmount = formatBankAmount(Math.abs(totals.differenceGbp));
  const selectedTotal = formatBankAmount(totals.selectedTotalGbp);

  const contentByOutcome: Record<MatchConfirmationOutcome, string[]> = {
    full: [
      `Matched: ${source.merchantName} (${amount} on ${source.date})`,
      "",
      "I've linked this bank line to:",
      ...selectedLines,
      "",
      "The amounts balance — this is a full match. The match is complete and this transaction has moved to Posted in Banking.",
    ],
    under: [
      `Matched: ${source.merchantName} (${amount} on ${source.date})`,
      "",
      "I've linked this bank line to:",
      ...selectedLines,
      "",
      `Selected records total ${selectedTotal} against the bank line of ${amount} — ${remainingAmount} remains unmatched.`,
      "",
      "Would you like to create a transaction to cover the difference?",
    ],
    over: [
      `The records you selected for ${source.merchantName} (${amount} on ${source.date}) total ${selectedTotal} — that's ${remainingAmount} more than the bank line.`,
      "",
      "Would you like to create a transaction with the amount left over?",
    ],
  };

  const workflowStepIdByOutcome: Record<MatchConfirmationOutcome, string> = {
    full: "bank-review-match-confirmed",
    under: "bank-review-match-difference",
    over: "bank-review-match-over",
  };

  const cardTitleByOutcome: Record<Extract<MatchConfirmationOutcome, "under">, string> = {
    under: `Partial match · ${source.merchantName}`,
  };

  const shared = {
    speaker: COPILOT_SPEAKER,
    content: contentByOutcome[outcome].join("\n"),
    workflowId: "bank-transactions-review" as const,
    workflowStepId: workflowStepIdByOutcome[outcome],
  };

  if (outcome === "full") {
    return {
      ...shared,
      cardTitle: `Matched · ${source.merchantName}`,
      cardTimestamp,
      canvasTitle: `Match · ${source.merchantName}`,
      bankReview: {
        summary:
          "This match balances to the penny. The transaction is now in Banking → Posted.",
        usesLedgerAccounts: options?.usesLedgerAccounts,
        focus: buildMatchedFocus(source, selectedMatches, options),
        matchContextItems: [...selectedMatches],
      },
    };
  }

  if (outcome === "over") {
    return {
      ...shared,
      bankReview: {
        focus: focusCanvas.focus,
        matchContextItems: [...selectedMatches],
        usesLedgerAccounts: options?.usesLedgerAccounts,
      },
    };
  }

  return {
    ...shared,
    cardTitle: cardTitleByOutcome[outcome],
    cardTimestamp,
    canvasTitle: `Match · ${source.merchantName}`,
    bankReview: {
      ...focusCanvas,
      summary: `${remainingAmount} remains on the bank line after the selected records.`,
      matchContextItems: [...selectedMatches],
    },
  };
}

/** Copilot turn after the user asks to create a transaction for an unmatched remainder. */
export function buildCreateDifferenceTransactionAssistantMessage(
  source: BankAccountTransaction,
  differenceGbp: number,
  options?: { usesLedgerAccounts?: boolean },
): Omit<CopilotMessage, "role"> {
  const amount = formatBankAmount(source.amount);
  const differenceAmount = formatBankAmount(Math.abs(differenceGbp));
  const focusCanvas = buildBankTransactionAskCanvas(source, options);
  const now = new Date();
  const cardTimestamp = formatClockTime(now.getHours(), now.getMinutes());

  return {
    speaker: COPILOT_SPEAKER,
    content: [
      `I can create a ${differenceAmount} transaction to cover the remaining amount on ${source.merchantName} (${amount} on ${source.date}).`,
      "",
      "Tell me how you'd like to code it, or describe what the extra amount was for and I'll suggest a category.",
    ].join("\n"),
    cardTitle: `Cover ${differenceAmount} · ${source.merchantName}`,
    cardTimestamp,
    canvasTitle: `Difference · ${source.merchantName}`,
    bankReview: {
      ...focusCanvas,
      summary: `${differenceAmount} remains unmatched on this bank line after your selected records.`,
    },
    workflowId: "bank-transactions-review",
    workflowStepId: "bank-review-create-difference-transaction",
  };
}

/** Copilot turn + canvas after the user asks to find similar transactions. */
export function buildFindMatchesAssistantMessage(
  source: BankAccountTransaction,
  matches: readonly BankTransactionMatchCandidate[],
  options?: { usesLedgerAccounts?: boolean },
): Omit<CopilotMessage, "role"> {
  const amount = formatBankAmount(source.amount);
  const focusCanvas = buildBankTransactionAskCanvas(source, options);
  const now = new Date();
  const cardTimestamp = formatClockTime(now.getHours(), now.getMinutes());
  const matchBreakdown = describeMatchRecordBreakdown(matches);

  return {
    speaker: COPILOT_SPEAKER,
    content: [
      `I found ${matches.length} possible matches for ${source.merchantName} (${amount} on ${source.date}): ${matchBreakdown}.`,
      "",
      "Tick the records you want, then tell me how you'd like to match them.",
    ].join("\n"),
    cardTitle: `Similar to ${source.merchantName}`,
    cardTimestamp,
    canvasTitle: `Possible matches · ${source.merchantName}`,
    bankReview: {
      summary:
        "These examples stay in Copilot. Tick records to add them to your message.",
      usesLedgerAccounts: focusCanvas.usesLedgerAccounts,
      focus: focusCanvas.focus,
      matchContextItems: [...matches],
    },
    workflowId: "bank-transactions-review",
    workflowStepId: "bank-review-find-matches",
  };
}

/** Copilot turn after the user asks to split one bank line. */
export function buildSplitTransactionAssistantMessage(
  source: BankAccountTransaction,
  usesLedgerAccounts = false,
): Omit<CopilotMessage, "role"> {
  const amount = formatBankAmount(source.amount);
  const focusCanvas = buildBankTransactionAskCanvas(source, { usesLedgerAccounts });
  const now = new Date();
  const cardTimestamp = formatClockTime(now.getHours(), now.getMinutes());

  return {
    speaker: COPILOT_SPEAKER,
    content: [
      `I can split ${source.merchantName} (${amount}) across multiple lines — for example if part of this payment was stock and part was personal.`,
      "",
      "Tell me how you'd like to divide it, or describe what each part was for and I'll suggest split lines.",
    ].join("\n"),
    cardTitle: `Split ${source.merchantName}`,
    cardTimestamp,
    canvasTitle: `Split · ${source.merchantName}`,
    bankReview: {
      ...focusCanvas,
      summary:
        "Describe how to split this payment. In Banking you can also open Split transaction to add lines and balance the total.",
    },
    workflowId: "bank-transactions-review",
    workflowStepId: "bank-review-split-transaction",
  };
}

/** Copilot turn after the user asks for a category or ledger account suggestion. */
export function buildSuggestCategoryAssistantMessage(
  source: BankAccountTransaction,
  usesLedgerAccounts: boolean,
): Omit<CopilotMessage, "role"> {
  const category = source.category?.trim() ?? "Uncategorised";
  const confidence = getBankCategoryConfidence(source);
  const displayValue = usesLedgerAccounts ? getLedgerAccountLabel(category) : category;
  const accountLabel = usesLedgerAccounts ? "ledger account" : "category";
  const factLabel = usesLedgerAccounts ? "Suggested ledger account" : "Suggested category";
  const amount = formatBankAmount(source.amount);
  const now = new Date();
  const cardTimestamp = formatClockTime(now.getHours(), now.getMinutes());
  const processingRoute = (
    source.defaultProcessingMode
    ?? (source.matchingStatus === "Full match" ? "match" : "create")
  ) === "match"
    ? "Match"
    : "Create";

  return {
    speaker: COPILOT_SPEAKER,
    content: [
      `Based on ${source.merchantName} and similar transactions, I'd keep this as ${displayValue}.`,
      "",
      confidence.explanation,
    ].join("\n"),
    cardTitle: `${source.merchantName} — ${displayValue}`,
    cardTimestamp,
    canvasTitle: `${source.merchantName} — ${displayValue}`,
    bankReview: {
      summary: `Review Copilot's ${accountLabel} suggestion before this transaction is posted.`,
      usesLedgerAccounts,
      focus: {
        title: source.merchantName,
        transaction: source,
        amount,
        meta: `${source.date} · ${source.description}${source.sourceAccountName ? ` · ${source.sourceAccountName}` : ""}`,
        status: "Suggestion ready",
        statusTone: "neutral",
        facts: [
          {
            label: "Bank description",
            value: `${source.description} · ${source.merchantType}`,
          },
          { label: factLabel, value: displayValue },
          {
            label: "Copilot confidence",
            value: `${confidence.level} confidence`,
          },
          { label: "Contact", value: source.contact ?? "Not assigned" },
          { label: "VAT rate", value: source.vatRate ?? "Not selected" },
          { label: "Processing route", value: processingRoute },
        ],
        note: `Post this suggestion, or keep the transaction open to choose another ${accountLabel} in Banking.`,
      },
    },
    workflowId: "bank-transactions-review",
    workflowStepId: "bank-review-suggest-category",
  };
}

export function resolveAskCopilotCanvasMessageIndex(
  messages: readonly CopilotMessage[],
  openCanvasIndex: number | null | undefined,
): number {
  if (typeof openCanvasIndex === "number") {
    return openCanvasIndex;
  }

  return messages.reduce<number>(
    (lastIndex, message, index) =>
      message.workflowStepId === "ask-bank-transaction" ? index : lastIndex,
    -1,
  );
}

/** Resolve the bank line a single-transaction Copilot canvas is about. */
export function resolveAskCopilotSourceTransaction(
  messages: readonly CopilotMessage[],
  canvasMessageIndex: number,
): BankAccountTransaction | undefined {
  const canvasMessage = messages[canvasMessageIndex];
  const focusTransaction = canvasMessage?.bankReview?.focus?.transaction;
  if (focusTransaction) return focusTransaction;

  for (let index = canvasMessageIndex; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.workflowStepId !== "ask-bank-transaction") continue;
    return message.bankReview?.focus?.transaction;
  }

  return undefined;
}

/**
 * PROTOTYPE: seed Copilot chat with an open bank-review canvas for one transaction.
 * Replace with a live workflow that loads the line from the bank feed API.
 */
export function buildBankTransactionAskCopilotSeed(
  transaction: BankAccountTransaction,
  options?: { usesLedgerAccounts?: boolean },
): CopilotChatSeededState {
  const amount = formatBankAmount(transaction.amount);
  const canvas = buildBankTransactionAskCanvas(transaction, options);
  const now = new Date();
  const cardTimestamp = formatClockTime(now.getHours(), now.getMinutes());

  return {
    messages: [
      {
        role: "assistant",
        speaker: COPILOT_SPEAKER,
        content: [
          `I've opened ${transaction.merchantName} (${amount} on ${transaction.date}) on the canvas.`,
          "",
          "Ask me anything about categorising, matching, VAT, or splitting this transaction.",
        ].join("\n"),
        cardTitle: `${transaction.merchantName} — ${amount}`,
        cardTimestamp,
        canvasTitle: transaction.description,
        bankReview: canvas,
        workflowId: "bank-transactions-review",
        workflowStepId: "ask-bank-transaction",
      },
    ],
    activeWorkflow: {
      workflowId: "bank-transactions-review",
      stepIndex: 0,
    },
    canvasMessageIndex: 0,
  };
}
