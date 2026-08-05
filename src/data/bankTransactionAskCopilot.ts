// MOCK DATA — replace with real API responses
/**
 * Builds a Copilot chat + bank-review canvas seed from a pending bank transaction.
 * Used when Banking → Ask Copilot opens the Business feed chat for one line.
 */

import type { CopilotChatSeededState } from "../components/copilot-sidebar/types";
import { formatClockTime } from "../utils/mockDates";
import {
  bankTransactionStatusLabel,
  formatBankAmount,
  getBankCategoryConfidence,
  type BankAccountTransaction,
} from "./bankAccountsData";
import type { BankReviewCanvasData, BankReviewFact } from "./bankReviewWorkflowData";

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

/** Canvas payload focused on the transaction the user asked about. */
export function buildBankTransactionAskCanvas(
  transaction: BankAccountTransaction,
): BankReviewCanvasData {
  const accountMeta = transaction.sourceAccountName
    ? ` · ${transaction.sourceAccountName}`
    : "";
  const confidence = getBankCategoryConfidence(transaction);

  return {
    summary:
      "This is the bank line you asked about. Review the details on the canvas, then tell me how you’d like to code, match, or adjust it.",
    focus: {
      title: transaction.description,
      amount: formatBankAmount(transaction.amount),
      meta: `${transaction.date}${accountMeta}`,
      status: bankTransactionStatusLabel(transaction.status),
      statusTone: statusToneForTransaction(transaction),
      facts: buildFocusFacts(transaction, confidence),
      note: confidence.explanation,
    },
  };
}

/**
 * PROTOTYPE: seed Copilot chat with an open bank-review canvas for one transaction.
 * Replace with a live workflow that loads the line from the bank feed API.
 */
export function buildBankTransactionAskCopilotSeed(
  transaction: BankAccountTransaction,
): CopilotChatSeededState {
  const amount = formatBankAmount(transaction.amount);
  const canvas = buildBankTransactionAskCanvas(transaction);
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
