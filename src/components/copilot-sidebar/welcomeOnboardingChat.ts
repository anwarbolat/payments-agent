import {
  EXPERIAN_SOURCE,
  ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
  ROSE_AND_RYE_INVOICE_TEMPLATE_SOURCES,
  ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  ROSE_AND_RYE_VERIFICATION_SOURCES,
  WELCOME_BANK_CONNECTION_ACTIONS,
  WELCOME_COMPANY_CONFIRMATION_ACTIONS,
  WELCOME_POST_BANK_ACTIONS,
} from "../../data/companiesHouseData";
import { WELCOME_INVOICE_STYLE_ACTIONS } from "../../data/invoiceTemplateThemes";
import { formatTodayTime } from "../../utils/mockDates";
import type { CopilotMessage } from "./types";

export const WELCOME_ONBOARDING_RESPONSE_PRESET =
  "welcome-company-confirmation" as const;

export function hasWelcomeInvoiceStyleFlow(messages: CopilotMessage[]): boolean {
  return messages.some(
    (message) =>
      message.workflowStepId === "onboarding-invoice-template" ||
      message.workflowStepId === "onboarding-invoice-colour-pick",
  );
}

export function buildWelcomeCompanyConfirmationMessage(): CopilotMessage {
  return {
    role: "assistant",
    content: [
      "Great, I'll use that information to personalise your setup. Let's work through it together.",
      "Can you confirm this is your business?",
    ].join("\n\n"),
    workflowStepId: "confirm-onboarding-company",
    companiesHouseProfile: ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
    messageSources: ROSE_AND_RYE_VERIFICATION_SOURCES,
  };
}

export function buildWelcomeBankConnectionMessage(): CopilotMessage {
  return {
    role: "assistant",
    content: [
      "Thanks — I've confirmed Rose & Rye Bakery Ltd.",
      "I've checked with Experian and found a business bank account that looks like it belongs to your company. Connecting it helps Sage organise your transactions from day one.",
    ].join("\n\n"),
    workflowStepId: "confirm-onboarding-bank",
    suggestedBankConnection: ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
    messageSources: [EXPERIAN_SOURCE],
  };
}

export function buildWelcomeCompanyDecisionReply(
  userMessage: string,
): CopilotMessage | null {
  if (userMessage === WELCOME_COMPANY_CONFIRMATION_ACTIONS[0]) {
    return buildWelcomeBankConnectionMessage();
  }

  if (userMessage === WELCOME_COMPANY_CONFIRMATION_ACTIONS[1]) {
    return {
      role: "assistant",
      content:
        "No problem. Tell me the registered company name or company number and I'll look for the right Companies House record.",
      workflowStepId: "onboarding-company-rejected",
    };
  }

  return null;
}

export function buildWelcomeBankWaitingMessage(): CopilotMessage {
  return {
    role: "assistant",
    content: `I've opened a secure Barclays window so you can approve the connection for ${ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT.accountName}.`,
    workflowStepId: "onboarding-bank-waiting",
    suggestedBankConnection: ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  };
}

export function buildWelcomeBankConnectedMessage(): CopilotMessage {
  return {
    role: "assistant",
    content: `${ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT.accountName} is connected securely.`,
    workflowStepId: "onboarding-bank-connected",
    suggestedBankConnection: ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  };
}

export function buildWelcomeBankImportingMessage(): CopilotMessage {
  return {
    role: "assistant",
    content:
      "I'm importing your recent transactions now — I'll let you know when they're ready to review.",
    workflowStepId: "onboarding-bank-importing",
    suggestedBankConnection: ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  };
}

export function buildWelcomeBankImportedMessage(): CopilotMessage {
  return {
    role: "assistant",
    content:
      "I'm importing today's Barclays transactions now, and I'll keep bringing them in as new activity arrives.",
    workflowStepId: "onboarding-bank-imported",
    suggestedBankConnection: ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  };
}

export function buildWelcomeBankConnectionCancelledMessage(): CopilotMessage {
  return {
    role: "assistant",
    content:
      "No problem — the Barclays connection was cancelled. Choose Connect to Barclays again when you're ready, or pick a different option.",
    workflowStepId: "onboarding-bank-cancelled",
  };
}

export function buildWelcomeInvoiceTemplateMessage(): CopilotMessage {
  return {
    role: "assistant",
    content: [
      "I've created an invoice template for Rose based on information from Companies House and your website, roseryebakery.co.uk.",
      "I've opened it on the canvas so we can refine the details together next. Try a suggested theme, or pick a different colour.",
    ].join("\n\n"),
    workflowStepId: "onboarding-invoice-template",
    canvasTitle: "Here is a preview of your invoice",
    cardTitle: "Invoice template",
    cardTimestamp: formatTodayTime(16, 58),
    invoiceTemplatePreview: true,
    messageSources: ROSE_AND_RYE_INVOICE_TEMPLATE_SOURCES,
  };
}

export function buildWelcomeInvoiceStyleSavedMessage(): CopilotMessage {
  return {
    role: "assistant",
    content:
      "Perfect — I've saved this invoice style for Rose & Rye Bakery Ltd. We can refine the details or move on whenever you're ready.",
    workflowStepId: "onboarding-invoice-style-saved",
  };
}

export function buildWelcomeInvoiceColourPickMessage(): CopilotMessage {
  return {
    role: "assistant",
    content:
      "Sure — pick a colour below and I'll update the invoice on the canvas as you go. Choose Use this style when you're happy.",
    workflowStepId: "onboarding-invoice-colour-pick",
  };
}

export function buildWelcomeSeeTransactionsMessage(): CopilotMessage {
  return {
    role: "assistant",
    content:
      "Your recent Barclays transactions are ready whenever you are. Tell me if you'd like to review, categorise, or match any of them.",
    workflowStepId: "onboarding-see-transactions",
  };
}

export function buildWelcomeBankDecisionReply(
  userMessage: string,
): CopilotMessage | null {
  if (userMessage === WELCOME_BANK_CONNECTION_ACTIONS[0]) {
    return buildWelcomeBankWaitingMessage();
  }

  if (userMessage === WELCOME_BANK_CONNECTION_ACTIONS[1]) {
    return {
      role: "assistant",
      content:
        "No problem. Tell me which bank you use for Rose & Rye Bakery Ltd, and I'll help you connect that instead.",
      workflowStepId: "onboarding-bank-choose-another",
    };
  }

  if (userMessage === WELCOME_BANK_CONNECTION_ACTIONS[2]) {
    return {
      role: "assistant",
      content:
        "I can help you explore business account options. What matters most — everyday banking, faster payments, or staying close to your bookkeeping?",
      workflowStepId: "onboarding-bank-need-account",
    };
  }

  return null;
}

export function buildWelcomePostBankDecisionReply(
  userMessage: string,
): CopilotMessage | null {
  if (userMessage === WELCOME_POST_BANK_ACTIONS[0]) {
    return buildWelcomeInvoiceTemplateMessage();
  }

  if (userMessage === WELCOME_POST_BANK_ACTIONS[1]) {
    return buildWelcomeSeeTransactionsMessage();
  }

  return null;
}

export function buildWelcomeInvoiceStyleDecisionReply(
  userMessage: string,
): CopilotMessage | null {
  if (userMessage === WELCOME_INVOICE_STYLE_ACTIONS[0]) {
    return buildWelcomeInvoiceStyleSavedMessage();
  }

  if (userMessage === WELCOME_INVOICE_STYLE_ACTIONS[1]) {
    return buildWelcomeInvoiceColourPickMessage();
  }

  return null;
}

/** Routes welcome-onboarding follow-ups after the first Companies House reply exists. */
export function buildWelcomeOnboardingFollowUp(
  userMessage: string,
  messages: CopilotMessage[],
): CopilotMessage | null {
  const hasInvoiceStyleFlow = hasWelcomeInvoiceStyleFlow(messages);
  if (hasInvoiceStyleFlow) {
    return buildWelcomeInvoiceStyleDecisionReply(userMessage);
  }

  const hasCompletedBankImport = messages.some(
    (message) => message.workflowStepId === "onboarding-bank-imported",
  );
  if (hasCompletedBankImport) {
    return buildWelcomePostBankDecisionReply(userMessage);
  }

  const hasBankOffer = messages.some(
    (message) =>
      message.suggestedBankConnection != null ||
      message.workflowStepId === "onboarding-bank-cancelled",
  );
  if (hasBankOffer) {
    return buildWelcomeBankDecisionReply(userMessage);
  }
  return buildWelcomeCompanyDecisionReply(userMessage);
}
