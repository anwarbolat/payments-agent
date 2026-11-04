// MOCK DATA — Copilot Help replies for split / personal-use transaction questions.

export type TransactionHelpReference = {
  label: string;
  subtitle?: string;
  transactionId?: string;
};

export const SPLIT_TRANSACTIONS_HELP_ARTICLE = {
  title: "Split transactions",
  lastModified: "23 March 2022",
  summary:
    "In Sage Sole Trader, you can split a transaction across multiple categories. This helps keep your records accurate when one payment covers different expenses.",
  description:
    "Use Split when one bank transaction needs to be recorded against more than one category or VAT treatment.",
  resolution: [
    "Select Split from the transaction you’re processing.",
    "Choose Amount (£) or Percentage (%) to set how to split the transaction.",
    "Enter a description for the first item.",
    "Enter the amount or percentage.",
    "Select a category for the item.",
    "Select Next.",
    "Choose Add remaining amount as Non-business, or select Add item to split the remaining balance further, or assign a different category.",
    "Select Save changes.",
  ],
  closingNote: "You can view the split in the Completed transactions area.",
} as const;

export const SPLIT_TRANSACTIONS_HELP_ARTICLE_URL =
  "https://gb-kb.sage.com/portal/app/portlets/results/viewsolution.jsp?solutionid=230315134620310";

/**
 * Detects split / allowable / personal-use help prompts.
 * Avoids colliding with chase "personalised" workflow choices.
 */
export function isTransactionHelpPrompt(prompt: string): boolean {
  const normalized = prompt.toLowerCase();
  if (normalized.includes("personalised") || normalized.includes("personalized")) {
    return false;
  }
  return (
    normalized.includes("split") ||
    normalized.includes("allowable") ||
    normalized.includes("personal use") ||
    normalized.includes("personal")
  );
}

function isPersonalUseHelpPrompt(prompt: string): boolean {
  const normalized = prompt.toLowerCase();
  if (normalized.includes("personalised") || normalized.includes("personalized")) {
    return false;
  }
  return (
    normalized.includes("personal use") ||
    normalized.includes("personal") ||
    normalized.includes("allowable") ||
    normalized.includes("not allowable") ||
    normalized.includes("drawings")
  );
}

function formatTransactionRef(reference?: TransactionHelpReference): {
  shortName: string;
  withDetail: string;
} {
  const label = reference?.label?.trim();
  if (!label) {
    return { shortName: "this transaction", withDetail: "this transaction" };
  }
  const withDetail = reference?.subtitle
    ? `${label} (${reference.subtitle})`
    : label;
  return { shortName: label, withDetail };
}

export type TransactionHelpReply = {
  content: string;
  helpSummary: {
    title: string;
    introduction: string;
    steps: string[];
    note?: string;
  };
  helpSource: {
    title: string;
    domain: string;
    url: string;
  };
};

/**
 * Builds a step-by-step Help reply tailored to the ask and any attached
 * transaction card (e.g. “part of this transaction is for personal use”).
 */
export function buildTransactionHelpReply(
  prompt: string,
  reference?: TransactionHelpReference,
): TransactionHelpReply {
  const { shortName, withDetail } = formatTransactionRef(reference);
  const helpSource = {
    title: "Split transactions",
    domain: "gb-kb.sage.com",
    url: SPLIT_TRANSACTIONS_HELP_ARTICLE_URL,
  } as const;

  if (isPersonalUseHelpPrompt(prompt)) {
    return {
      content: `If part of ${withDetail} was for personal use, split it so only the business share is treated as a business expense.`,
      helpSummary: {
        title: "Split out the personal share",
        introduction: `Work through ${shortName} in Split transaction so the personal amount is recorded separately.`,
        steps: [
          `Open Split for ${shortName}.`,
          "On the first line, keep the business share — set the description, category, VAT rate, and amount.",
          "Add a second line for the personal share and enter that amount.",
          "Categorise the personal line as personal / drawings (or your non-business category) so it isn’t claimed as a business cost.",
          "Check the Split total matches the original amount (Difference £0.00), then Post.",
        ],
      },
      helpSource,
    };
  }

  return {
    content: `Here’s how to split ${withDetail} when one payment needs more than one category.`,
    helpSummary: {
      title: "Split the transaction",
      introduction: `Use Split on ${shortName} to record each part of the payment separately.`,
      steps: [
        `Open Split for ${shortName}.`,
        "Confirm or change the Contact shared across every split line.",
        "For each line, enter a Description, Category, VAT rate, and Amount.",
        "Add lines if you need more parts. The Split amount must match the Original amount so the Difference is £0.00.",
        "Optionally upload a receipt, then select Post.",
      ],
    },
    helpSource,
  };
}
