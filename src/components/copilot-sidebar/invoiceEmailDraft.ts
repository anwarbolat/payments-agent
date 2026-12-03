// MOCK DATA — replace with real API / orchestration responses

import type { CopilotMessage, InvoiceDocument } from "./types";
import { CANNY_CAKES_EMAIL } from "./constants";
import {
  OVERDUE_CHASE_CUSTOMERS,
  type OverdueChaseCustomer,
  formatChaseTotal,
} from "../../data/overdueInvoicesChaseData";

type EmailDraftContent = {
  subject: string;
  body: string;
};

export type InvoiceEmailDraft = EmailDraftContent & (
  | { kind: "template"; attachmentName?: never; attachmentNames?: never; recipientEmail?: never }
  | { kind?: "email"; attachmentName: string; attachmentNames?: string[]; recipientEmail: string }
);

const REMINDER_SENDER_NAME = "Rose & Rye Bakery Ltd";

export function buildPaymentReminderTemplateDraft(): InvoiceEmailDraft {
  return {
    kind: "template",
    subject: "Overdue invoice [Invoice number]",
    body: [
      "Dear [Customer name],",
      "",
      "Invoice [Invoice number] for [Invoice amount] is overdue. The outstanding balance was due on [Due date]. Please arrange payment at your earliest convenience. If you have already paid, please disregard this reminder.",
      "",
      "Regards,",
      "Northbridge Design",
    ].join("\n"),
  };
}

type ReminderInvoiceDetail = {
  id: string;
  outstanding: string;
  daysOverdue: number;
};

const DEFAULT_REMINDER_INVOICES: ReminderInvoiceDetail[] = [
  { id: "SI-2612", outstanding: "£412.00", daysOverdue: 7 },
  { id: "SI-2491", outstanding: "£203.50", daysOverdue: 18 },
];

function findLatestEmailDraftIndex(messages: CopilotMessage[]): number {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (
      message.role === "assistant" &&
      message.workflowStepId === "email-invoice-draft"
    ) {
      return index;
    }
  }
  return -1;
}

export function findPendingEmailDraft(
  messages: CopilotMessage[]
): InvoiceEmailDraft | null {
  const draftIndex = findLatestEmailDraftIndex(messages);
  if (draftIndex === -1) {
    return null;
  }

  const draftMessage = messages[draftIndex];
  if (draftMessage.emailDraft) {
    return draftMessage.emailDraft;
  }

  const invoiceDocument = findLatestInvoiceDocument(
    messages.slice(0, draftIndex + 1)
  );
  return invoiceDocument ? buildInvoiceEmailDraft(invoiceDocument) : null;
}

/** Persist user edits on the latest email-invoice-draft assistant message */
export function applyEmailDraftEdits(
  messages: CopilotMessage[],
  emailDraft: InvoiceEmailDraft
): CopilotMessage[] {
  const draftIndex = findLatestEmailDraftIndex(messages);
  if (draftIndex === -1) {
    return messages;
  }

  return messages.map((message, index) =>
    index === draftIndex ? { ...message, emailDraft } : message
  );
}

export function hasPendingEmailDraft(messages: CopilotMessage[]): boolean {
  const draftIndex = findLatestEmailDraftIndex(messages);
  if (draftIndex === -1) {
    return false;
  }

  const afterDraft = messages.slice(draftIndex + 1);

  if (
    afterDraft.some(
      (message) =>
        message.role === "assistant" &&
        message.workflowStepId === "email-invoice-send"
    )
  ) {
    return false;
  }

  return !afterDraft.some((message) => message.role === "user");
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

export function buildInvoiceReminderEmailDraft(
  invoiceIds: string[],
  recipientEmail = CANNY_CAKES_EMAIL,
  invoiceDetails: ReminderInvoiceDetail[] = DEFAULT_REMINDER_INVOICES
): InvoiceEmailDraft {
  const details = invoiceIds.map((id) => {
    const match = invoiceDetails.find((invoice) => invoice.id === id);
    return (
      match ?? {
        id,
        outstanding: "",
        daysOverdue: 0,
      }
    );
  });

  const invoiceLines = details.map((invoice) => {
    const overdueLabel =
      invoice.daysOverdue > 0
        ? `, ${invoice.daysOverdue} days overdue`
        : "";
    return `${invoice.id} (${invoice.outstanding}${overdueLabel})`;
  });

  const invoiceList =
    invoiceLines.length === 2
      ? `${invoiceLines[0]} and ${invoiceLines[1]}`
      : invoiceLines.join(", ");

  const totalOutstandingGbp = details.reduce((sum, invoice) => {
    const amount = parseFloat(invoice.outstanding.replace(/[£,]/g, ""));
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);

  const totalOutstanding = `£${totalOutstandingGbp.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const body = [
    "Hi Finance team,",
    "",
    `I'm following up on outstanding invoices ${invoiceList}. Together these total ${totalOutstanding} and require your attention.`,
    "",
    "Could you please confirm when payment will be made, or advise if anything is preventing settlement? If payment has already been sent, please share the payment reference so we can reconcile our records.",
    "",
    "I'd appreciate a response within the next two working days.",
    "",
    "Kind regards,",
    REMINDER_SENDER_NAME,
  ].join("\n");

  const attachmentNames = invoiceIds.map((id) => `${id}.pdf`);

  return {
    subject: `Action required: overdue invoices ${invoiceIds.join(" and ")}`,
    body,
    attachmentName: attachmentNames[0],
    attachmentNames,
    recipientEmail,
  };
}

function appendExtraNote(body: string, extraNote?: string): string {
  if (!extraNote) {
    return body;
  }

  const lines = body.split("\n");
  const closingIndex = lines.findIndex((line) => line.startsWith("Kind regards,"));
  if (closingIndex === -1) {
    return `${body}\n\n${extraNote}`;
  }

  return [...lines.slice(0, closingIndex), "", extraNote, "", ...lines.slice(closingIndex)].join(
    "\n",
  );
}

/** One friendly reminder listing every overdue invoice — sent to each customer separately. */
export function buildGenericOverdueChaseEmailDraft(
  customers: readonly OverdueChaseCustomer[] = OVERDUE_CHASE_CUSTOMERS,
  extraNote?: string,
): InvoiceEmailDraft {
  const invoiceLines = customers.map(
    (customer) =>
      `${customer.invoiceId} for ${customer.customer} (${customer.outstanding}, ${customer.daysOverdue} days overdue)`,
  );

  const totalOutstanding = formatChaseTotal(customers);

  const baseBody = [
    "Hi there,",
    "",
    "I hope you are well. I am writing from Rose & Rye Bakery Ltd about the overdue sales invoices below:",
    "",
    ...invoiceLines.map((line) => `• ${line}`),
    "",
    `Together these total ${totalOutstanding}. Could you please confirm when payment will be made, or let us know if anything is preventing settlement?`,
    "",
    "If payment has already been sent, please share the payment reference so we can reconcile our records.",
    "",
    "Kind regards,",
    REMINDER_SENDER_NAME,
  ].join("\n");

  const body = appendExtraNote(baseBody, extraNote);

  return {
    subject: `Friendly reminder: overdue invoices totalling ${totalOutstanding}`,
    body,
    attachmentName: `${customers[0]?.invoiceId ?? "invoice"}.pdf`,
    attachmentNames: customers.map((customer) => `${customer.invoiceId}.pdf`),
    recipientEmail: customers.map((customer) => customer.email).join("; "),
  };
}

/** Personalised chase email for one customer — used largest balance first in the workflow. */
export function buildPersonalisedOverdueChaseEmailDraft(
  customer: OverdueChaseCustomer,
  extraNote?: string,
): InvoiceEmailDraft {
  const baseBody = [
    `Hi ${customer.contactName.split(" ")[0]},`,
    "",
    `I hope you are well. I am following up on sales invoice ${customer.invoiceId} for ${customer.outstanding}, which is now ${customer.daysOverdue} days overdue.`,
    "",
    "Could you please confirm when payment will be made, or let us know if anything is preventing settlement? If payment has already been sent, please share the payment reference so we can reconcile our records.",
    "",
    "Kind regards,",
    REMINDER_SENDER_NAME,
  ].join("\n");

  const body = appendExtraNote(baseBody, extraNote);

  return {
    subject: `Friendly reminder: invoice ${customer.invoiceId} from ${REMINDER_SENDER_NAME}`,
    body,
    attachmentName: `${customer.invoiceId}.pdf`,
    recipientEmail: customer.email,
  };
}
