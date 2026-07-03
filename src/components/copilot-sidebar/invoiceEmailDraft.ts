// MOCK DATA — replace with real API / orchestration responses

import type { CopilotMessage, InvoiceDocument } from "./types";
import { CANNY_CAKES_EMAIL } from "./constants";

export type InvoiceEmailDraft = {
  subject: string;
  body: string;
  attachmentName: string;
  recipientEmail: string;
};

export function hasPendingEmailDraft(messages: CopilotMessage[]): boolean {
  const draftIndex = messages.findIndex(
    (message) =>
      message.role === "assistant" && message.workflowStepId === "email-invoice-draft"
  );
  if (draftIndex === -1) {
    return false;
  }

  if (
    messages.some(
      (message) =>
        message.role === "assistant" && message.workflowStepId === "email-invoice-send"
    )
  ) {
    return false;
  }

  return !messages.slice(draftIndex + 1).some((message) => message.role === "user");
}

export function findLatestInvoiceDocument(
  messages: CopilotMessage[]
): InvoiceDocument | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role === "assistant" && message.invoiceDocument) {
      return message.invoiceDocument;
    }
  }
  return undefined;
}

export function buildInvoiceEmailDraft(
  invoice: InvoiceDocument,
  recipientEmail = CANNY_CAKES_EMAIL
): InvoiceEmailDraft {
  const totalSummary = invoice.discountLabel
    ? `${invoice.total} (incl. VAT, ${invoice.discountLabel} applied)`
    : `${invoice.total} (incl. VAT)`;

  const body = [
    "Hi Finance team,",
    "",
    `Please find attached invoice ${invoice.invoiceNumber} for ${totalSummary}.`,
    "",
    `Payment is due by ${invoice.dueDate}. Let me know if you have any questions.`,
    "",
    "Many thanks,",
    invoice.from.name,
  ].join("\n");

  return {
    subject: `Invoice ${invoice.invoiceNumber} from ${invoice.from.name}`,
    body,
    attachmentName: `${invoice.invoiceNumber}.pdf`,
    recipientEmail,
  };
}
