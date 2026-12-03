// MOCK DATA — replace with real API / orchestration responses

import type {
  ActiveWorkflowState,
  CopilotChatSeededState,
  CopilotMessage,
  CopilotMessageSpeaker,
  CopilotQuickPickConfig,
  CopilotWorkflowDefinition,
  CopilotWorkflowId,
  CopilotWorkflowStep,
  InvoiceDocument,
} from "./types";
import type { ThreadedChoiceQuestion } from "../ChoicePicker";
import {
  ANDERTON_FUELS_EMAIL,
  ANDERTON_FUELS_HOLD_MESSAGE,
  APPLY_DISCOUNT_FOLLOW_UP_LABEL,
  CANNY_CAKES_EMAIL,
  EMAIL_INVOICE_FOLLOW_UP_LABEL,
  KEEP_SUPPLIER_PAYMENT_ON_HOLD_LABEL,
  REMINDER_INVOICE_IDS,
  SEND_INVOICE_EMAIL_LABEL,
  SEND_INVOICE_REMINDERS_LABEL,
  SEND_SUPPLIER_EMAIL_LABEL,
  UNBLOCK_SUPPLIER_PAYMENT_LABEL,
  USE_CANNY_CAKES_EMAIL_LABEL,
  CHASE_OVERDUE_INVOICES_LABEL,
  CONTINUE_NEXT_CHASE_LABEL,
  DRAFT_CHASE_EMAILS_LABEL,
  DRAFT_PAYMENT_REMINDER_TEMPLATE_LABEL,
  SAVE_PAYMENT_REMINDER_TEMPLATE_LABEL,
  PAY_BILLS_LABEL,
  REVIEW_PENDING_TRANSACTIONS_LABEL,
  REVIEW_VAT_RETURN_LABEL,
  SUBMIT_VAT_LABEL,
  VAT_REGISTRATION_THRESHOLD_MESSAGE,
  VAT_REGISTRATION_THRESHOLD_TITLE,
  PREPARE_VAT_REGISTRATION_LABEL,
  BELMONT_QUOTE_MESSAGE,
  BELMONT_QUOTE_TITLE,
  BELMONT_FOLLOW_UP_LABEL,
  BELMONT_APPLY_SWEETENER_LABEL,
  BANK_REVIEW_WORKFLOW_PROMPT,
  ACCEPT_RECOMMENDED_VAT_SCHEME_LABEL,
  APPLY_REVERSE_CHARGE_CHANGES_LABEL,
  ASK_ACCOUNTANT_REVERSE_CHARGE_LABEL,
  ASK_ACCOUNTANT_VAT_SCHEME_LABEL,
  ASK_PRIYA_VAT_ACTION_LABEL,
  KEEP_CURRENT_SCHEME_AND_FLAG_LABEL,
  LOG_AS_NEW_INCOME_VAT_ACTION_LABEL,
  NOT_BUSINESS_RELATED_VAT_ACTION_LABEL,
  RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL,
  REVIEW_VAT_SCHEME_CHANGE_LABEL,
  PROFIT_TREND_WHY_LABEL,
} from "./constants";
import {
  PROFIT_TREND_USER_PROMPT,
} from "../../data/profitTrendMockData";
import {
  BANK_REVIEW_AUTO_PROCESSED_COUNT,
  BANK_REVIEW_AUTO_PROCESSED_TOTAL_IN,
  BANK_REVIEW_AUTO_PROCESSED_TOTAL_OUT,
  BANK_REVIEW_PENDING_COUNT,
  BANK_REVIEW_PENDING_ITEMS,
  BANK_REVIEW_PENDING_TRANSACTIONS,
} from "../../data/bankReviewWorkflowData";
import {
  buildGenericOverdueChaseEmailDraft,
  buildInvoiceReminderEmailDraft,
  buildPersonalisedOverdueChaseEmailDraft,
  buildPaymentReminderTemplateDraft,
} from "./invoiceEmailDraft";
import { AGENT_HUB_FEED_ACCESS } from "../../data/agentHubData";
import {
  BUSINESS_HEALTH_BRIEFING_TITLE,
  ROSE_AND_RYE_BUSINESS_HEALTH,
} from "../../data/businessHealthData";
import { INVOICE_DOCUMENTS } from "../../data/invoiceDetailData";
import {
  buildMorningAdminOverdueInvoiceRows,
  MORNING_ADMIN_OVERDUE_INVOICE_COUNT,
  MORNING_ADMIN_OVERDUE_INVOICE_TOTAL,
  MORNING_ADMIN_PURCHASE_RECEIPT_COUNT,
  MORNING_ADMIN_PURCHASE_RECEIPTS,
  MORNING_ADMIN_UNMATCHED_BANK_LINES,
} from "../../data/morningAdminWorkflowData";
import {
  buildOverdueChaseInvoiceRows,
  getChaseCustomers,
  OVERDUE_CHASE_CUSTOMERS,
  OVERDUE_CHASE_TOTAL,
  parseChaseInvoiceIdsFromMessage,
  parseChaseQuickPickAnswers,
  resolveChaseInvoiceIds,
} from "../../data/overdueInvoicesChaseData";
import { ROSE_AND_RYE_VAT_RETURN } from "../../data/vatReturnData";
import {
  OUTSTANDING_VAT_ACTIONS_FIRST,
  OUTSTANDING_VAT_ACTIONS_PRIYA_REPLY,
  OUTSTANDING_VAT_ACTIONS_SECOND,
  REVERSE_CHARGE_ACTION_DETAILS,
  STANDARD_RATE_VAT_TREATMENT,
  UNASSIGNED_PAYMENT_DETAILS,
} from "../../data/outstandingVatActionsData";
import { VAT_SCHEME_COMPARISON } from "../../data/vatSchemeData";
import {
  formatDDMMMYYYY,
  formatMonthYearLong,
  formatTodayTime,
  mockAddDays,
  mockDayInMonth,
  mockDaysAgo,
  mockDaysOverdue,
  mockNow,
  mockSlashedDate,
  MOCK_MONTH,
  MOCK_VAT_PERIOD_LABEL,
} from "../../utils/mockDates";

function speakerFromFeed(id: string): CopilotMessageSpeaker {
  const member = AGENT_HUB_FEED_ACCESS.find((person) => person.id === id);
  if (!member) {
    return { id, name: id };
  }
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    src: member.src,
    initials: member.initials,
  };
}

const PRIYA_SPEAKER = speakerFromFeed("priya");
const COPILOT_SPEAKER = speakerFromFeed("copilot");
const OAK_CO_ACCOUNTANTS_SPEAKER: CopilotMessageSpeaker = {
  ...PRIYA_SPEAKER,
  name: "Priya, Oak & Co accountants",
};

/** Primary demo workflows — shown as welcome suggestion buttons */
export const FEATURED_WORKFLOW_PROMPTS = [
  "Show outstanding invoices from last month",
  "Create an invoice to Canny Cakes",
  "Show me how my profit has changed over the last 6 months.",
] as const;

const cannyCakesIssueDate = mockDayInMonth(MOCK_MONTH.current, 2);
const cannyCakesDueDate = mockAddDays(cannyCakesIssueDate, 14);
const outstandingInvoicesLastMonthLabel = formatMonthYearLong(MOCK_MONTH.lastMonth);

const CANNY_CAKES_INVOICE: InvoiceDocument = {
  invoiceNumber: "SI-2847",
  issueDate: formatDDMMMYYYY(cannyCakesIssueDate),
  dueDate: formatDDMMMYYYY(cannyCakesDueDate),
  status: "Draft",
  sentStatus: "Unsent",
  from: {
    name: "Rose & Rye Bakery Ltd",
    addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
    email: "accounts@roseandrye.co.uk",
  },
  billTo: {
    name: "Canny Cakes Ltd",
    addressLines: ["Unit 3, Harbour Trade Park", "Hull", "HU1 2BN"],
    email: "finance@cannycakes.co.uk",
  },
  deliverTo: {
    name: "Canny Cakes Ltd",
    addressLines: ["Unit 3, Harbour Trade Park", "Hull", "HU1 2BN"],
    email: "finance@cannycakes.co.uk",
  },
  lineItems: [
    {
      description: "Three-tier celebration cake",
      quantity: 1,
      unitPrice: "£320.00",
      amount: "£320.00",
      vatRate: "20%",
      vatAmount: "£64.00",
    },
    {
      description: "Custom fondant decoration",
      quantity: 1,
      unitPrice: "£85.00",
      amount: "£85.00",
      vatRate: "20%",
      vatAmount: "£17.00",
    },
    {
      description: "Display and setup",
      quantity: 1,
      unitPrice: "£25.00",
      amount: "£25.00",
      vatRate: "20%",
      vatAmount: "£5.00",
    },
  ],
  subtotal: "£430.00",
  deliveryFee: "£5.95",
  vatRate: "20%",
  vatAmount: "£87.19",
  total: "£523.14",
  paymentTermsLabel: "Net 14",
  notes: "Payment due within 14 days. Please quote invoice number on transfer.",
};

/** Next Friday from today (or today if already Friday) — quote sweetener deadline */
function mockUpcomingFriday(): Date {
  const today = mockNow();
  today.setHours(0, 0, 0, 0);
  const day = today.getDay(); // 0 Sun … 5 Fri
  const daysUntilFriday = (5 - day + 7) % 7;
  return mockAddDays(today, daysUntilFriday);
}

const belmontQuoteIssueDate = mockDaysAgo(10);
const belmontQuoteValidUntil = mockUpcomingFriday();

/** £7,400 inc. VAT: net £6,166.67 + VAT £1,233.33 */
const BELMONT_QUOTE: InvoiceDocument = {
  documentType: "quote",
  invoiceNumber: "SQ-1904",
  issueDate: formatDDMMMYYYY(belmontQuoteIssueDate),
  dueDate: formatDDMMMYYYY(belmontQuoteValidUntil),
  status: "Sent",
  sentStatus: "Awaiting response",
  paymentTermsLabel: "Valid until Friday",
  from: {
    name: "Rose & Rye Bakery Ltd",
    addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
    email: "accounts@roseandrye.co.uk",
  },
  billTo: {
    name: "Belmont Hotel Ltd",
    addressLines: ["2 Belmont Road", "Harrogate", "HG2 0EX"],
    email: "events@belmonthotel.co.uk",
  },
  deliverTo: {
    name: "Belmont Hotel Ltd Ballroom",
    addressLines: ["2 Belmont Road", "Harrogate", "HG2 0EX"],
    email: "events@belmonthotel.co.uk",
  },
  lineItems: [
    {
      description: "Corporate buffet catering (120 covers)",
      quantity: 1,
      unitPrice: "£4,000.00",
      amount: "£4,000.00",
      vatRate: "20%",
      vatAmount: "£800.00",
    },
    {
      description: "Three-tier celebration cake centrepiece",
      quantity: 1,
      unitPrice: "£1,500.00",
      amount: "£1,500.00",
      vatRate: "20%",
      vatAmount: "£300.00",
    },
    {
      description: "On-site staffing and setup",
      quantity: 1,
      unitPrice: "£666.67",
      amount: "£666.67",
      vatRate: "20%",
      vatAmount: "£133.33",
    },
  ],
  subtotal: "£6,166.67",
  vatRate: "20%",
  vatAmount: "£1,233.33",
  total: "£7,400.00",
  notes:
    "Quote unanswered for 10 days. Optional 5% sweetener (£370) if accepted by Friday.",
};

/** Same quote with 5% sweetener applied (£370 off → £7,030.00) */
const BELMONT_QUOTE_WITH_SWEETENER: InvoiceDocument = {
  ...BELMONT_QUOTE,
  discountLabel: "5% sweetener",
  discountAmount: "−£370.00",
  total: "£7,030.00",
  notes: "5% sweetener applied. Valid until Friday if Belmont accepts.",
};

const INVOICE_TOTAL_GBP = 523.14;

export const INVOICE_DISCOUNT_TYPE_QUESTION: ThreadedChoiceQuestion = {
  id: "discount-type",
  prompt: "Would you like to apply a percentage off or a fixed amount?",
  includeSomethingElse: false,
  options: [
    { id: "percentage-off", label: "Percentage off" },
    { id: "fixed-amount", label: "Fixed amount" },
  ],
};

export function getInvoiceDiscountValueQuestion(typeOptionId: string): ThreadedChoiceQuestion {
  if (typeOptionId === "fixed-amount") {
    return {
      id: "discount-value",
      prompt: "What amount would you like to discount?",
      options: [
        { id: "amount-25", label: "£25.00" },
        { id: "amount-50", label: "£50.00" },
        { id: "amount-100", label: "£100.00" },
      ],
    };
  }

  return {
    id: "discount-value",
    prompt:
      "What percentage discount would you like to apply? In the past you've given a 5% discount to Canny Cakes.",
    options: [
      { id: "pct-5", label: "5%" },
      { id: "pct-10", label: "10%" },
      { id: "pct-15", label: "15%" },
    ],
  };
}

/** Opens the branched discount quick pick after Apply discount */
export const INVOICE_DISCOUNT_QUICK_PICK: CopilotQuickPickConfig = {
  id: "invoice-discount",
};

function parseDiscountAnswerBlocks(userBlock: string) {
  return userBlock
    .split("\n\n")
    .map((block) => {
      const answerLine = block.split("\n").find((line) => line.startsWith("A: "));
      return answerLine?.slice(3).trim() ?? "";
    })
    .filter(Boolean);
}

export function parseMoneyGBP(value: string): number {
  return parseFloat(value.replace(/[£,\s]/g, "")) || 0;
}

function formatMoneyGBP(value: number): string {
  return `£${value.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export type ParsedInvoiceDiscount = {
  discountLabel: string;
  discountGbp: number;
  newTotalGbp: number;
  newVatGbp: number;
};

export function parseInvoiceDiscount(
  userBlock: string,
  invoiceTotalGbp = INVOICE_TOTAL_GBP,
  invoiceVatGbp = parseMoneyGBP(CANNY_CAKES_INVOICE.vatAmount)
): ParsedInvoiceDiscount | null {
  if (userBlock.includes("A: No preference")) {
    return null;
  }

  const [typeAnswer = "", valueAnswer = ""] = parseDiscountAnswerBlocks(userBlock);

  const buildResult = (discountLabel: string, discountGbp: number): ParsedInvoiceDiscount => {
    const newTotalGbp = Math.max(0, invoiceTotalGbp - discountGbp);
    return {
      discountLabel,
      discountGbp,
      newTotalGbp,
      // PROTOTYPE: VAT line stays fixed; discount row reconciles the new total
      newVatGbp: invoiceVatGbp,
    };
  };

  if (typeAnswer === "Percentage off" || typeAnswer.includes("Percentage")) {
    const percentMatch = valueAnswer.match(/^(\d+(?:\.\d+)?)\s*%?$/);
    if (percentMatch) {
      const percent = parseFloat(percentMatch[1]);
      return buildResult(`${percent}% discount`, invoiceTotalGbp * (percent / 100));
    }
  }

  if (typeAnswer === "Fixed amount" || typeAnswer.includes("Fixed")) {
    const amountMatch = valueAnswer.match(/£?\s*(\d+(?:\.\d{2})?)/);
    if (amountMatch) {
      return buildResult("Discount", parseFloat(amountMatch[1]));
    }
  }

  return null;
}

export function applyDiscountToInvoiceDocument(
  invoice: InvoiceDocument,
  userBlock: string
): InvoiceDocument | null {
  const parsed = parseInvoiceDiscount(
    userBlock,
    parseMoneyGBP(invoice.total),
    parseMoneyGBP(invoice.vatAmount)
  );
  if (!parsed) {
    return null;
  }

  return {
    ...invoice,
    discountLabel: parsed.discountLabel,
    discountAmount: `-${formatMoneyGBP(parsed.discountGbp)}`,
    vatAmount: formatMoneyGBP(parsed.newVatGbp),
    total: formatMoneyGBP(parsed.newTotalGbp),
  };
}

export function buildInvoiceDiscountAssistantReply(
  userBlock: string,
  invoiceTotalGbp = INVOICE_TOTAL_GBP
): string {
  if (userBlock.includes("A: No preference")) {
    return `No discount applied. Invoice SI-2847 remains at ${formatMoneyGBP(invoiceTotalGbp)}.`;
  }

  const parsed = parseInvoiceDiscount(userBlock, invoiceTotalGbp);
  if (parsed) {
    if (parsed.discountLabel.endsWith("% discount")) {
      const percent = parsed.discountLabel.replace("% discount", "");
      return `I've applied a ${percent}% discount (${formatMoneyGBP(parsed.discountGbp)}) to invoice SI-2847. The new total is ${formatMoneyGBP(parsed.newTotalGbp)}.`;
    }
    return `I've applied a ${formatMoneyGBP(parsed.discountGbp)} discount to invoice SI-2847. The new total is ${formatMoneyGBP(parsed.newTotalGbp)}.`;
  }

  const [, valueAnswer = ""] = parseDiscountAnswerBlocks(userBlock);
  if (valueAnswer) {
    return `I've noted your discount (${valueAnswer}) for invoice SI-2847. I'll update the invoice accordingly.`;
  }

  return `I've noted your discount preference for invoice SI-2847. I'll update the invoice accordingly.`;
}

const OUTSTANDING_INVOICES_LAST_MONTH: Omit<CopilotMessage, "role"> = {
  content:
    `There are 24 invoices from ${outstandingInvoicesLastMonthLabel} that remain outstanding, totalling £18,420.`,
  cardTitle: `Unpaid invoices for ${outstandingInvoicesLastMonthLabel}`,
  cardTimestamp: formatTodayTime(16, 49),
  canvasTitle: `Unpaid invoices for ${outstandingInvoicesLastMonthLabel}`,
  invoices: [
    { id: "SI-101", date: mockSlashedDate(MOCK_MONTH.lastMonth, 2), customer: "Cafe A", total: "£45.00", outstanding: "£45.00", issued: "Yes", status: "Unpaid" },
    { id: "SI-102", date: mockSlashedDate(MOCK_MONTH.lastMonth, 3), customer: "Cafe B", total: "£78.50", outstanding: "£78.50", issued: "Yes", status: "Unpaid" },
    { id: "SI-103", date: mockSlashedDate(MOCK_MONTH.lastMonth, 4), customer: "Cafe C", total: "£92.00", outstanding: "£92.00", issued: "Yes", status: "Unpaid" },
    { id: "SI-482", date: mockSlashedDate(MOCK_MONTH.lastMonth, 5), customer: "Whisk & Whip", total: "£200.50", outstanding: "£200.50", issued: "Yes", status: "Unpaid" },
    { id: "SI-193", date: mockSlashedDate(MOCK_MONTH.lastMonth, 8), customer: "The Cookie Jar", total: "£175.25", outstanding: "£175.25", issued: "Yes", status: "Unpaid" },
    { id: "SI-521", date: mockSlashedDate(MOCK_MONTH.lastMonth, 12), customer: "Savory Sweets", total: "£300.00", outstanding: "£300.00", issued: "Yes", status: "Unpaid" },
    { id: "SI-334", date: mockSlashedDate(MOCK_MONTH.lastMonth, 15), customer: "Culinary Creations", total: "£425.75", outstanding: "£425.75", issued: "Yes", status: "Unpaid" },
  ],
  totalRecords: 24,
};

/** Demo prompt after emailing SI-2847 — opens customer outstanding invoices on canvas */
export const CUSTOMER_OUTSTANDING_INVOICES_PROMPT =
  "Can you show me all outstanding invoices for this customer";

const CANNY_CAKES_OUTSTANDING_INVOICES: Omit<CopilotMessage, "role"> = {
  content:
    "Canny Cakes Ltd has 3 outstanding invoices, totalling £1,138.64.",
  cardTitle: "Outstanding invoices for Canny Cakes Ltd",
  cardTimestamp: formatTodayTime(16, 56),
  canvasTitle: "Outstanding invoices for Canny Cakes Ltd",
  invoices: [
    {
      id: "SI-2847",
      date: mockSlashedDate(MOCK_MONTH.current, 2),
      customer: "Canny Cakes Ltd",
      total: "£523.14",
      outstanding: "£523.14",
      issued: "Yes",
      status: "Unpaid",
    },
    {
      id: "SI-2612",
      date: mockSlashedDate(MOCK_MONTH.lastMonth, 18),
      customer: "Canny Cakes Ltd",
      total: "£412.00",
      outstanding: "£412.00",
      issued: "Yes",
      status: "Unpaid",
      daysOverdue: mockDaysOverdue(MOCK_MONTH.lastMonth, 18),
    },
    {
      id: "SI-2491",
      date: mockSlashedDate(MOCK_MONTH.lastMonth, 4),
      customer: "Canny Cakes Ltd",
      total: "£203.50",
      outstanding: "£203.50",
      issued: "Yes",
      status: "Unpaid",
      daysOverdue: mockDaysOverdue(MOCK_MONTH.lastMonth, 4),
    },
  ],
  totalRecords: 3,
};

function normalizeMessage(text: string) {
  return text.trim().toLowerCase();
}

function matchesOutstandingInvoicesLastMonth(text: string) {
  const normalized = normalizeMessage(text);
  if (normalized === normalizeMessage(FEATURED_WORKFLOW_PROMPTS[0])) {
    return true;
  }
  return (
    (normalized.includes("outstanding") || normalized.includes("unpaid")) &&
    (normalized.includes("last month") || normalized.includes("previous month"))
  );
}

function matchesCreateInvoiceCannyCakes(text: string) {
  // Only the exact welcome-chip prompt keeps the canvas demo.
  // Other “create invoice … Canny Cakes …” asks open the New invoice form.
  const normalized = normalizeMessage(text);
  return normalized === normalizeMessage(FEATURED_WORKFLOW_PROMPTS[1]);
}

function matchesGuidedCreateInvoice(text: string) {
  // Disabled: create-invoice prompts now open `/invoices/new` via parseCreateInvoicePrompt
  // in useCopilotChat (form + Copilot field list). Keep Canny Cakes on its own workflow.
  void text;
  return false;
}

function matchesInvoiceCustomerDetails(text: string) {
  return normalizeMessage(text).length > 1;
}

type GuidedInvoiceRequest = {
  customerName: string;
  lineItems: InvoiceDocument["lineItems"];
};

const GUIDED_INVOICE_UNIT_PRICES = [
  { match: "croissant", unitPrice: 2.75 },
  { match: "sourdough", unitPrice: 4.5 },
] as const;

function formatGbp(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(value);
}

function capitaliseDescription(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function parseGuidedInvoiceRequest(text: string): GuidedInvoiceRequest {
  const trimmed = text.trim();
  const customerMatch = trimmed.match(
    /invoice\s+for\s+(.+?)(?=\s+for\s+\d+\b|$)/i,
  );
  const customerName =
    customerMatch?.[1]?.trim() ||
    trimmed
      .split("\n")[0]
      ?.replace(
        /^(?:it(?:'s| is)\s+for|the invoice is for|invoice for|for)\s+/i,
        "",
      )
      .trim() ||
    "Canny Cakes Ltd";

  const itemSource = customerMatch
    ? trimmed.slice((customerMatch.index ?? 0) + customerMatch[0].length)
    : trimmed;
  const lineItems: InvoiceDocument["lineItems"] = [];
  const itemPattern = /(\d+)\s+(.+?)(?=(?:\s+and\s+|\s*,\s*)\d+\s+|$)/gi;
  let match: RegExpExecArray | null;

  while ((match = itemPattern.exec(itemSource.replace(/^\s*for\s+/i, "")))) {
    const quantity = Number(match[1]);
    const rawDescription = match[2]?.trim().replace(/[.,]$/, "") ?? "Item";
    const unitPrice =
      GUIDED_INVOICE_UNIT_PRICES.find(({ match: product }) =>
        normalizeMessage(rawDescription).includes(product),
      )?.unitPrice ?? 10;
    const netAmount = quantity * unitPrice;
    const vatAmount = netAmount * 0.2;

    lineItems.push({
      description: capitaliseDescription(rawDescription),
      quantity,
      unitPrice: formatGbp(unitPrice),
      amount: formatGbp(netAmount),
      vatRate: "20%",
      vatAmount: formatGbp(vatAmount),
    });
  }

  return {
    customerName,
    lineItems: lineItems.length > 0 ? lineItems : CANNY_CAKES_INVOICE.lineItems,
  };
}

function buildGuidedInvoice(request: GuidedInvoiceRequest): InvoiceDocument {
  const subtotal = request.lineItems.reduce(
    (total, item) => total + parseMoneyGBP(item.amount),
    0,
  );
  const vatAmount = request.lineItems.reduce(
    (total, item) => total + parseMoneyGBP(item.vatAmount),
    0,
  );
  const issueDate = mockNow();
  const dueDate = mockAddDays(issueDate, 14);
  const isGreenfieldCafe = normalizeMessage(request.customerName).includes(
    "greenfield café",
  );

  return {
    ...CANNY_CAKES_INVOICE,
    invoiceNumber: "SI-2848",
    issueDate: formatDDMMMYYYY(issueDate),
    dueDate: formatDDMMMYYYY(dueDate),
    billTo: {
      name: request.customerName,
      addressLines: isGreenfieldCafe
        ? ["27 Fossgate", "York", "YO1 9TA"]
        : [],
      ...(isGreenfieldCafe
        ? { email: "accounts@greenfieldcafe.co.uk" }
        : {}),
    },
    deliverTo: {
      name: request.customerName,
      addressLines: isGreenfieldCafe
        ? ["27 Fossgate", "York", "YO1 9TA"]
        : [],
    },
    lineItems: request.lineItems,
    subtotal: formatGbp(subtotal),
    deliveryFee: undefined,
    vatAmount: formatGbp(vatAmount),
    total: formatGbp(subtotal + vatAmount),
  };
}

function matchesEmailInvoiceFollowUp(text: string) {
  return normalizeMessage(text) === normalizeMessage(EMAIL_INVOICE_FOLLOW_UP_LABEL);
}

function matchesUseCannyCakesEmail(text: string) {
  return normalizeMessage(text) === normalizeMessage(USE_CANNY_CAKES_EMAIL_LABEL);
}

function matchesSendInvoiceEmail(text: string) {
  return normalizeMessage(text) === normalizeMessage(SEND_INVOICE_EMAIL_LABEL);
}

function matchesApplyDiscountFollowUp(text: string) {
  return normalizeMessage(text) === normalizeMessage(APPLY_DISCOUNT_FOLLOW_UP_LABEL);
}

function matchesCustomerOutstandingInvoices(text: string) {
  const normalized = normalizeMessage(text);
  if (normalized === normalizeMessage(CUSTOMER_OUTSTANDING_INVOICES_PROMPT)) {
    return true;
  }
  return (
    (normalized.includes("outstanding") || normalized.includes("unpaid")) &&
    normalized.includes("invoice") &&
    (normalized.includes("this customer") ||
      normalized.includes("canny cakes") ||
      normalized.includes("for customer"))
  );
}

function matchesSendInvoiceReminders(text: string) {
  const normalized = normalizeMessage(text);
  if (normalized === normalizeMessage(SEND_INVOICE_REMINDERS_LABEL)) {
    return true;
  }
  return (
    normalized.includes("reminder") &&
    normalized.includes("invoice") &&
    (normalized.includes("these 2") ||
      normalized.includes("these two") ||
      normalized.includes("2 invoice"))
  );
}

function matchesPayingSuppliers(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized.includes("paying suppliers") ||
    normalized.includes("anderton fuels") ||
    (normalized.includes("payment hold") && normalized.includes("anderton")) ||
    (normalized.includes("review") &&
      normalized.includes("anderton") &&
      normalized.includes("payment"))
  );
}

function matchesSendSupplierEmail(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(SEND_SUPPLIER_EMAIL_LABEL) ||
    (normalized.includes("send") && normalized.includes("email")) ||
    (normalized.includes("email") &&
      (normalized.includes("verify") || normalized.includes("anderton")))
  );
}

function matchesKeepSupplierPaymentOnHold(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(KEEP_SUPPLIER_PAYMENT_ON_HOLD_LABEL) ||
    (normalized.includes("keep") && normalized.includes("hold")) ||
    (normalized.includes("don") && normalized.includes("call")) ||
    normalized === "no"
  );
}

function matchesUnblockSupplierPayment(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(UNBLOCK_SUPPLIER_PAYMENT_LABEL) ||
    (normalized.includes("unblock") && normalized.includes("payment")) ||
    (normalized.includes("release") && normalized.includes("payment"))
  );
}

function matchesChaseOverdueInvoices(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(CHASE_OVERDUE_INVOICES_LABEL) ||
    (normalized.includes("chase") &&
      (normalized.includes("overdue") || normalized.includes("invoice")))
  );
}

export const CHASE_OVERDUE_WORKFLOW_PROMPT =
  "List all overdue sales invoices. Sort by amount and days late, then draft a friendly chase email for the largest balance first";

function matchesChaseOverdueInvoicesWorkflow(text: string) {
  const normalized = normalizeMessage(text);
  return (
    matchesChaseOverdueInvoices(text) ||
    normalized.includes("list all overdue sales invoices") ||
    (normalized.includes("overdue") &&
      normalized.includes("invoice") &&
      (normalized.includes("draft") ||
        normalized.includes("prioriti") ||
        normalized.includes("reminder") ||
        normalized.includes("payment")))
  );
}

function matchesDraftChaseEmails(text: string) {
  return normalizeMessage(text) === normalizeMessage(DRAFT_CHASE_EMAILS_LABEL);
}

function matchesDraftPaymentReminderTemplate(text: string) {
  return normalizeMessage(text) === normalizeMessage(DRAFT_PAYMENT_REMINDER_TEMPLATE_LABEL);
}

function matchesSavePaymentReminderTemplate(text: string) {
  return normalizeMessage(text) === normalizeMessage(SAVE_PAYMENT_REMINDER_TEMPLATE_LABEL);
}

function matchesBeginChaseDraft(text: string) {
  const invoiceIds = parseChaseInvoiceIdsFromMessage(text);
  return (
    matchesDraftChaseEmails(text) || (invoiceIds !== null && invoiceIds.length > 1)
  );
}

function getSingleChaseCustomer(text: string) {
  const invoiceIds = parseChaseInvoiceIdsFromMessage(text);
  return invoiceIds?.length === 1 ? getChaseCustomers(invoiceIds)[0] : undefined;
}

function matchesGenericChaseChoice(text: string) {
  const { style } = parseChaseQuickPickAnswers(text);
  return style === "generic";
}

function matchesPersonalisedChaseChoice(text: string) {
  const { style } = parseChaseQuickPickAnswers(text);
  return style === "personalised";
}

function matchesContinueNextChaseReminder(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(CONTINUE_NEXT_CHASE_LABEL) ||
    normalized.includes("next reminder")
  );
}

function buildChaseWorkflowState(
  stepIndex: number,
  activeWorkflow: ActiveWorkflowState,
  chaseInvoiceIds?: readonly string[],
): ActiveWorkflowState {
  return {
    workflowId: "chase-overdue-invoices",
    stepIndex,
    chaseInvoiceIds: chaseInvoiceIds ?? activeWorkflow.chaseInvoiceIds,
    personalisedChaseIndex: activeWorkflow.personalisedChaseIndex ?? 0,
  };
}

function buildChaseSelectionAcknowledgement(
  customers: readonly (typeof OVERDUE_CHASE_CUSTOMERS)[number][],
): string {
  if (customers.length === OVERDUE_CHASE_CUSTOMERS.length) {
    return "";
  }

  const customerLines = customers.map(
    (customer) =>
      `• ${customer.customer} — ${customer.invoiceId} (${customer.outstanding}, ${customer.daysOverdue} days overdue)`,
  );

  return [
    `I'll prepare reminders for the ${customers.length} invoices you selected:`,
    "",
    ...customerLines,
    "",
  ].join("\n");
}

/** Opens the chase style + tone quick pick after Draft chase emails */
export const CHASE_OVERDUE_QUICK_PICK: CopilotQuickPickConfig = {
  id: "chase-overdue-questions",
};

function buildChaseOverdueInvoicesMessage(): Omit<CopilotMessage, "role"> {
  return {
    content: `${OVERDUE_CHASE_CUSTOMERS.length} overdue sales invoices totalling ${OVERDUE_CHASE_TOTAL}, sorted by amount and days late.`,
    speaker: COPILOT_SPEAKER,
    invoices: buildOverdueChaseInvoiceRows(),
    totalRecords: OVERDUE_CHASE_CUSTOMERS.length,
    workflowId: "chase-overdue-invoices",
    workflowStepId: "show-overdue-invoices",
  };
}

function buildPersonalisedChaseDraftMessage(
  customer: (typeof OVERDUE_CHASE_CUSTOMERS)[number],
  userText: string,
  customers: readonly (typeof OVERDUE_CHASE_CUSTOMERS)[number][],
): Omit<CopilotMessage, "role"> {
  const { extraNote } = parseChaseQuickPickAnswers(userText);
  const customerIndex = customers.findIndex(
    (entry) => entry.invoiceId === customer.invoiceId,
  );
  const ordinal =
    customerIndex === 0
      ? customers.length === 1
        ? "your selected invoice"
        : "largest selected balance first"
      : `next customer (${customer.customer})`;

  return {
    content: [
      `I've drafted a friendly reminder for ${customer.customer} (${ordinal}). Review it below, edit if needed, then send.`,
      "",
      `${customer.invoiceId} is ${customer.outstanding} and ${customer.daysOverdue} days overdue.`,
    ].join("\n"),
    speaker: COPILOT_SPEAKER,
    workflowId: "chase-overdue-invoices",
    workflowStepId: "email-invoice-draft",
    emailDraft: buildPersonalisedOverdueChaseEmailDraft(customer, extraNote),
  };
}

function buildPersonalisedChaseSendMessage(
  workflowState?: ActiveWorkflowState,
): Omit<CopilotMessage, "role"> {
  const customers = getChaseCustomers(workflowState?.chaseInvoiceIds);
  const index = workflowState?.personalisedChaseIndex ?? 0;
  const current = customers[index];
  const next = customers[index + 1];

  if (next) {
    return {
      content: [
        `Reminder sent to ${current.customer} (${current.email}).`,
        "",
        `${next.customer} is next — ${next.invoiceId} for ${next.outstanding}, ${next.daysOverdue} days overdue.`,
      ].join("\n"),
      speaker: COPILOT_SPEAKER,
      workflowId: "chase-overdue-invoices",
      workflowStepId: "chase-personalised-sent-pending",
    };
  }

  const total = customers.reduce((sum, customer) => sum + customer.outstandingValue, 0);
  const totalLabel = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(total);

  return {
    content: [
      `Reminder sent to ${current.customer} (${current.email}).`,
      "",
      `All ${customers.length} selected invoice${customers.length === 1 ? "" : "s"} (${totalLabel}) have been chased. I'll update statuses when payments arrive.`,
    ].join("\n"),
    speaker: COPILOT_SPEAKER,
    workflowId: "chase-overdue-invoices",
    workflowStepId: "chase-complete",
  };
}

function matchesPayBills(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(PAY_BILLS_LABEL) ||
    (normalized.includes("pay") &&
      (normalized.includes("bill") || normalized.includes("payable")))
  );
}

function matchesReviewPendingTransactions(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(REVIEW_PENDING_TRANSACTIONS_LABEL) ||
    (normalized.includes("pending") &&
      (normalized.includes("transaction") || normalized.includes("bank")))
  );
}

function matchesMorningAdminWorkflow(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized.includes("morning bookkeeping") ||
    normalized.includes("morning admin") ||
    (normalized.includes("continue") &&
      normalized.includes("workflow") &&
      (normalized.includes("receipt") || normalized.includes("bookkeeping")))
  );
}

function matchesBankTransactionReview(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(BANK_REVIEW_WORKFLOW_PROMPT) ||
    normalized === normalizeMessage(REVIEW_PENDING_TRANSACTIONS_LABEL) ||
    normalized.includes("autocategor") ||
    (normalized.includes("automatic") && normalized.includes("reconcil")) ||
    (normalized.includes("last") &&
      (normalized.includes("signed in") || normalized.includes("logged in"))) ||
    (normalized.includes("bank") &&
      (normalized.includes("processed") || normalized.includes("automatic"))) ||
    (normalized.includes("pending") &&
      (normalized.includes("transaction") || normalized.includes("bank")))
  );
}

function buildBankReviewSummaryMessage(): Omit<CopilotMessage, "role"> {
  const processedTitle = `${BANK_REVIEW_AUTO_PROCESSED_COUNT} transactions processed automatically`;

  return {
    content: [
      `I processed ${BANK_REVIEW_AUTO_PROCESSED_COUNT} transactions for you automatically this month: ${BANK_REVIEW_AUTO_PROCESSED_TOTAL_OUT} out and ${BANK_REVIEW_AUTO_PROCESSED_TOTAL_IN} in. Everything was coded and matched without needing you.`,
      "",
      `${BANK_REVIEW_PENDING_COUNT} still need your review. I've prepared a category suggestion for each. Shall we work through them?`,
    ].join("\n"),
    cardTitle: processedTitle,
    cardTimestamp: formatTodayTime(7, 40),
    canvasTitle: processedTitle,
    bankReview: {
      summary: `Every line below was coded and matched without your input, between ${BANK_REVIEW_AUTO_PROCESSED_TOTAL_OUT} of spend and ${BANK_REVIEW_AUTO_PROCESSED_TOTAL_IN} of takings.`,
      usePostedTransactions: true,
      transactionsCaption: "Processed this month",
    },
    workflowId: "bank-transactions-review",
    workflowStepId: "bank-review-summary",
  };
}

/**
 * Short replies people give when they aren't clicking a chip. Matching these lets
 * any answer move the banking review on by exactly one question, because
 * resolveWorkflowStep takes the first matching step after the current one.
 */
const BANK_REVIEW_GENERIC_REPLIES = [
  "yes",
  "yep",
  "yeah",
  "ok",
  "okay",
  "sure",
  "please",
  "go ahead",
  "do it",
  "no",
  "nope",
  "not",
  "skip",
  "next",
  "continue",
];

function matchesBankReviewReply(text: string, keywords: string[]) {
  const normalized = normalizeMessage(text);
  return (
    keywords.some((keyword) => normalized.includes(keyword)) ||
    BANK_REVIEW_GENERIC_REPLIES.some((reply) => normalized.includes(reply))
  );
}

/** True when the user turned the suggestion down rather than accepting it */
function isBankReviewDecline(text: string, declineKeywords: string[]) {
  const normalized = normalizeMessage(text);
  return declineKeywords.some((keyword) => normalized.includes(keyword));
}

function matchesReviewVatReturnFollowUp(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(REVIEW_VAT_RETURN_LABEL) ||
    (normalized.includes("vat") && normalized.includes("review"))
  );
}

function matchesSubmitVat(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(SUBMIT_VAT_LABEL) ||
    (normalized.includes("submit") && normalized.includes("vat"))
  );
}

function matchesExactAction(text: string, label: string) {
  return normalizeMessage(text).startsWith(normalizeMessage(label));
}

function matchesAskPriyaVatAction(text: string) {
  return matchesExactAction(text, ASK_PRIYA_VAT_ACTION_LABEL);
}

function matchesRecommendLoggingVatAction(text: string) {
  return matchesExactAction(text, RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL);
}

function buildPriyaUnassignedPaymentRecommendation(): Omit<CopilotMessage, "role"> {
  return {
    content: [
      "I've reviewed the payment and the supporting quote.",
      "",
      `It appears to be business income from ${UNASSIGNED_PAYMENT_DETAILS.businessName}. I recommend logging it at ${STANDARD_RATE_VAT_TREATMENT.label.toLowerCase()}, which gives a VAT amount of ${UNASSIGNED_PAYMENT_DETAILS.vatAmount}.`,
    ].join("\n"),
    speaker: PRIYA_SPEAKER,
    cardTitle: "Unassigned payment reviewed",
    cardTimestamp: formatTodayTime(9, 48),
    canvasTitle: "Outstanding VAT actions",
    outstandingVatActions: OUTSTANDING_VAT_ACTIONS_PRIYA_REPLY,
    suggestedVatTreatment: STANDARD_RATE_VAT_TREATMENT,
    workflowId: "outstanding-vat-actions",
    workflowStepId: "unassigned-payment-priya-reply",
  };
}

/** Copilot follow-up after Priya types her own reply in the outstanding VAT thread. */
export function buildCustomPriyaVatReplyFollowUp(): Omit<CopilotMessage, "role"> {
  return {
    content: [
      `${PRIYA_SPEAKER.name} has replied.`,
      "",
      "You can log this as new income or mark it as not business related.",
    ].join("\n"),
    speaker: COPILOT_SPEAKER,
    cardTitle: "2 outstanding VAT actions",
    cardTimestamp: formatTodayTime(9, 48),
    canvasTitle: "Outstanding VAT actions",
    outstandingVatActions: OUTSTANDING_VAT_ACTIONS_PRIYA_REPLY,
    workflowId: "outstanding-vat-actions",
    workflowStepId: "unassigned-payment-priya-reply",
  };
}

function matchesLogVatIncome(text: string) {
  return matchesExactAction(text, LOG_AS_NEW_INCOME_VAT_ACTION_LABEL);
}

function matchesNotBusinessRelatedVatAction(text: string) {
  return matchesExactAction(text, NOT_BUSINESS_RELATED_VAT_ACTION_LABEL);
}

function matchesApplyReverseChargeChanges(text: string) {
  return matchesExactAction(text, APPLY_REVERSE_CHARGE_CHANGES_LABEL);
}

function matchesAskAccountantReverseCharge(text: string) {
  return matchesExactAction(text, ASK_ACCOUNTANT_REVERSE_CHARGE_LABEL);
}

function matchesAcceptRecommendedVatScheme(text: string) {
  return matchesExactAction(text, ACCEPT_RECOMMENDED_VAT_SCHEME_LABEL);
}

function matchesAskAccountantVatScheme(text: string) {
  return matchesExactAction(text, ASK_ACCOUNTANT_VAT_SCHEME_LABEL);
}

function matchesReviewVatSchemeChange(text: string) {
  return matchesExactAction(text, REVIEW_VAT_SCHEME_CHANGE_LABEL);
}

function matchesKeepCurrentVatScheme(text: string) {
  return matchesExactAction(text, KEEP_CURRENT_SCHEME_AND_FLAG_LABEL);
}

function matchesPrepareVatRegistration(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(PREPARE_VAT_REGISTRATION_LABEL) ||
    (normalized.includes("prepare") && normalized.includes("registration"))
  );
}

function matchesBelmontFollowUp(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(BELMONT_FOLLOW_UP_LABEL) ||
    (normalized.includes("follow") && !normalized.includes("sweetener"))
  );
}

function matchesBelmontApplySweetener(text: string) {
  const normalized = normalizeMessage(text);
  return (
    normalized === normalizeMessage(BELMONT_APPLY_SWEETENER_LABEL) ||
    normalized.includes("sweetener") ||
    normalized.includes("sweetner")
  );
}

function matchesProfitTrendPrompt(text: string) {
  const normalized = normalizeMessage(text);
  const hasProfit = normalized.includes("profit");
  const hasChange =
    normalized.includes("changed") ||
    normalized.includes("change") ||
    normalized.includes("trend");
  const hasPeriod =
    normalized.includes("6 month") ||
    normalized.includes("six month") ||
    normalized.includes("last 6") ||
    normalized.includes("last six");
  return (
    normalized === normalizeMessage(PROFIT_TREND_USER_PROMPT) ||
    (hasProfit && hasChange && hasPeriod)
  );
}

function matchesProfitTrendWhy(text: string) {
  return matchesExactAction(text, PROFIT_TREND_WHY_LABEL);
}

export function shouldPostBankReviewTransaction(text: string) {
  return !isBankReviewDecline(
    text,
    ["another", "change", "manual", "not", "no", "skip"],
  );
}

function buildBankReviewPendingSteps(): CopilotWorkflowStep[] {
  const transactionSteps = BANK_REVIEW_PENDING_ITEMS.map((item, index) => {
    const previousItem = BANK_REVIEW_PENDING_ITEMS[index - 1];

    return {
      id: item.stepId,
      opensCanvas: true,
      matchUserMessage: (text: string) => index === 0
        ? matchesBankReviewReply(text, ["start", "review", "work through", "them"])
        : matchesBankReviewReply(text, ["post", "suggestion", "category", "another", "use"]),
      buildAssistantMessage: (userText: string) => {
        const reviewTitle = `${item.merchantName} - ${item.categorySuggestion}`;

        return {
          content: [
            ...(previousItem
              ? [
                  !shouldPostBankReviewTransaction(userText)
                    ? `I've left ${previousItem.merchantName} open so you can choose another category in Banking.`
                    : `Posted: ${previousItem.merchantName} to ${previousItem.categorySuggestion}.`,
                  "",
                ]
              : []),
            `${index + 1} of ${BANK_REVIEW_PENDING_COUNT}: ${item.merchantName}, ${item.amount}.`,
            "",
            `Suggested category: ${item.categorySuggestion}`,
            item.rationale,
            "",
            "Post this suggestion, or keep the transaction open to choose another category in Banking.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: reviewTitle,
          cardTimestamp: formatTodayTime(7, 41 + index),
          canvasTitle: reviewTitle,
          bankReview: item.canvas,
          workflowId: "bank-transactions-review" as const,
          workflowStepId: item.stepId,
        };
      },
    };
  });

  const finalItem = BANK_REVIEW_PENDING_ITEMS[BANK_REVIEW_PENDING_ITEMS.length - 1];
  const completionStep: CopilotWorkflowStep = {
    id: "bank-review-complete",
    opensCanvas: true,
    matchUserMessage: (text) =>
      matchesBankReviewReply(text, ["post", "suggestion", "category", "another", "use"]),
    buildAssistantMessage: (userText) => ({
      content: [
        finalItem && !shouldPostBankReviewTransaction(userText)
          ? `I've left ${finalItem.merchantName} open so you can choose another category in Banking.`
          : finalItem
            ? `Posted: ${finalItem.merchantName} to ${finalItem.categorySuggestion}.`
            : "Review complete.",
        "",
        `That's all ${BANK_REVIEW_PENDING_COUNT} pending transactions reviewed. Posted items are now in Banking → Posted; anything you left open is still in Pending.`,
      ].join("\n"),
      speaker: COPILOT_SPEAKER,
      cardTitle: `${BANK_REVIEW_PENDING_COUNT} pending transactions reviewed`,
      cardTimestamp: formatTodayTime(7, 49),
      canvasTitle: `${BANK_REVIEW_PENDING_COUNT} transactions reviewed with Copilot`,
      bankReview: {
        summary: `These ${BANK_REVIEW_PENDING_COUNT} transactions were reviewed with Copilot. Posted suggestions now appear in Banking → Posted; any alternatives remain open in Pending.`,
        reviewedTransactions: BANK_REVIEW_PENDING_TRANSACTIONS,
        transactionsCaption: "Transactions reviewed with Copilot",
      },
      workflowId: "bank-transactions-review",
      workflowStepId: "bank-review-complete",
    }),
  };

  return [...transactionSteps, completionStep];
}

/** Build a bank-review thread that opens directly on a transaction needing review. */
export function buildSeededBankReviewForTransaction(
  transactionId: string,
): CopilotChatSeededState | null {
  const itemIndex = BANK_REVIEW_PENDING_ITEMS.findIndex(
    (item) => item.transactionId === transactionId,
  );
  if (itemIndex < 0) return null;

  const item = BANK_REVIEW_PENDING_ITEMS[itemIndex];
  const reviewTitle = item.merchantName + " - " + item.categorySuggestion;
  const message: CopilotMessage = {
    role: "assistant",
    content: [
      itemIndex + 1 + " of " + BANK_REVIEW_PENDING_COUNT + ": " + item.merchantName + ", " + item.amount + ".",
      "",
      "Suggested category: " + item.categorySuggestion,
      item.rationale,
      "",
      "Post this suggestion, or keep the transaction open to choose another category in Banking.",
    ].join("\n"),
    speaker: COPILOT_SPEAKER,
    cardTitle: reviewTitle,
    cardTimestamp: formatTodayTime(7, 41 + itemIndex),
    canvasTitle: reviewTitle,
    bankReview: item.canvas,
    workflowId: "bank-transactions-review",
    workflowStepId: item.stepId,
  };

  return {
    messages: [message],
    activeWorkflow: {
      workflowId: "bank-transactions-review",
      stepIndex: itemIndex + 1,
    },
    canvasMessageIndex: 0,
  };
}

/** Ordered workflow definitions — add steps to each array as the flows grow */
export const COPILOT_WORKFLOWS: CopilotWorkflowDefinition[] = [
  {
    id: "outstanding-invoices-last-month",
    label: FEATURED_WORKFLOW_PROMPTS[0],
    matchUserMessage: matchesOutstandingInvoicesLastMonth,
    steps: [
      {
        id: "show-invoice-table",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          ...OUTSTANDING_INVOICES_LAST_MONTH,
          workflowId: "outstanding-invoices-last-month",
          workflowStepId: "show-invoice-table",
        }),
      },
    ],
  },
  {
    id: "create-invoice-canny-cakes",
    label: FEATURED_WORKFLOW_PROMPTS[1],
    matchUserMessage: matchesCreateInvoiceCannyCakes,
    steps: [
      {
        id: "show-created-invoice",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content:
            "Based on the email forwarded from Canny Cakes a sales invoice SI-2847 has been created and the total is £523.14 including VAT.",
          cardTitle: "Invoice SI-2847",
          cardTimestamp: formatTodayTime(16, 53),
          canvasTitle: "Invoice SI-2847",
          invoiceDocument: CANNY_CAKES_INVOICE,
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "show-created-invoice",
        }),
      },
      {
        id: "apply-discount",
        matchUserMessage: matchesApplyDiscountFollowUp,
        opensQuickPick: INVOICE_DISCOUNT_QUICK_PICK,
      },
      {
        id: "email-invoice-confirm",
        matchUserMessage: matchesEmailInvoiceFollowUp,
        buildAssistantMessage: () => ({
          content: `Canny Cakes Ltd already has an email on file. Would you like to use: ${CANNY_CAKES_EMAIL}?`,
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "email-invoice-confirm",
        }),
      },
      {
        id: "email-invoice-draft",
        matchUserMessage: matchesUseCannyCakesEmail,
        buildAssistantMessage: () => ({
          content:
            "I've drafted an email for you. Review it below, edit if needed, then send.",
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "email-invoice-draft",
        }),
      },
      {
        id: "email-invoice-send",
        matchUserMessage: matchesSendInvoiceEmail,
        buildAssistantMessage: () => ({
          content: `I've sent invoice SI-2847 to ${CANNY_CAKES_EMAIL}. They'll receive it shortly.`,
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "email-invoice-send",
        }),
      },
      {
        id: "show-customer-outstanding-invoices",
        matchUserMessage: matchesCustomerOutstandingInvoices,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          ...CANNY_CAKES_OUTSTANDING_INVOICES,
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "show-customer-outstanding-invoices",
        }),
      },
      {
        id: "invoice-reminder-draft",
        matchUserMessage: matchesSendInvoiceReminders,
        buildAssistantMessage: () => ({
          content:
            "I've drafted an email for you. Review it below, edit if needed, then send.",
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "email-invoice-draft",
          emailDraft: buildInvoiceReminderEmailDraft([...REMINDER_INVOICE_IDS]),
        }),
      },
      {
        id: "invoice-reminder-send",
        matchUserMessage: matchesSendInvoiceEmail,
        buildAssistantMessage: () => ({
          content: `I've sent the payment reminder to ${CANNY_CAKES_EMAIL} for invoices SI-2612 and SI-2491. They should receive it shortly.`,
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "email-invoice-send",
        }),
      },
    ],
  },
  {
    id: "create-invoice-guided",
    label: "Create a sales invoice",
    matchUserMessage: matchesGuidedCreateInvoice,
    steps: [
      {
        id: "ask-invoice-details",
        buildAssistantMessage: () => ({
          content:
            "Who is the invoice for? Send me the customer name and, if you have them, the line items, amount and due date.",
          workflowId: "create-invoice-guided",
          workflowStepId: "ask-invoice-details",
        }),
      },
      {
        id: "show-created-invoice",
        matchUserMessage: matchesInvoiceCustomerDetails,
        opensCanvas: true,
        buildAssistantMessage: (userText) => {
          const request = parseGuidedInvoiceRequest(userText);
          const invoice = buildGuidedInvoice(request);
          return {
            content: `I've created draft invoice ${invoice.invoiceNumber} for ${request.customerName}. The total is ${invoice.total} including VAT. Review it and tell me if anything needs changing.`,
            cardTitle: `Invoice ${invoice.invoiceNumber}`,
            cardTimestamp: formatTodayTime(
              mockNow().getHours(),
              mockNow().getMinutes(),
            ),
            canvasTitle: `Invoice ${invoice.invoiceNumber}`,
            invoiceDocument: invoice,
            workflowId: "create-invoice-guided",
            workflowStepId: "show-created-invoice",
          };
        },
      },
    ],
  },
  {
    id: "outstanding-vat-actions",
    label: "Review the outstanding VAT actions",
    matchUserMessage: (text) => {
      const normalized = normalizeMessage(text);
      return normalized.includes("outstanding") && normalized.includes("vat");
    },
    steps: [
      {
        id: "show-outstanding-vat-actions",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "There are two outstanding VAT actions to resolve before this return can be submitted.",
            "",
            `First, I found an unassigned ${UNASSIGNED_PAYMENT_DETAILS.amount} payment from ${UNASSIGNED_PAYMENT_DETAILS.businessName}. Review the evidence and choose how it should be treated.`,
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "2 outstanding VAT actions",
          cardTimestamp: formatTodayTime(9, 46),
          canvasTitle: "Outstanding VAT actions",
          outstandingVatActions: OUTSTANDING_VAT_ACTIONS_FIRST,
          workflowId: "outstanding-vat-actions",
          workflowStepId: "show-outstanding-vat-actions",
        }),
      },
      {
        id: "unassigned-payment-ask-priya",
        matchUserMessage: matchesAskPriyaVatAction,
        opensCanvas: false,
        buildAssistantMessage: () => ({
          content: [
            "I've sent your question to Priya Sharma, your accountant at Oak & Co. Accountants.",
            "",
            "She'll review the unassigned payment and recommend how it should be treated on this VAT return. Copilot will let you know when she responds.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          showAwaitingAccountantTile: true,
          workflowId: "outstanding-vat-actions",
          workflowStepId: "unassigned-payment-ask-priya",
        }),
      },
      {
        id: "unassigned-payment-priya-reply",
        matchUserMessage: matchesRecommendLoggingVatAction,
        opensCanvas: false,
        buildAssistantMessage: () => buildPriyaUnassignedPaymentRecommendation(),
      },
      {
        id: "unassigned-payment-log-income",
        matchUserMessage: matchesLogVatIncome,
        opensCanvas: true,
        buildAssistantMessage: (userText) => ({
          content: [
            `I've logged the ${UNASSIGNED_PAYMENT_DETAILS.amount} payment from ${UNASSIGNED_PAYMENT_DETAILS.businessName} as new income${userText.includes(":") ? ` using ${userText.split(":").slice(1).join(":").trim()}` : ""}.`,
            "",
            `One action remains: ${REVERSE_CHARGE_ACTION_DETAILS.description.toLowerCase()}`,
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "1 outstanding VAT action",
          cardTimestamp: formatTodayTime(9, 49),
          canvasTitle: "Outstanding VAT actions",
          outstandingVatActions: OUTSTANDING_VAT_ACTIONS_SECOND,
          workflowId: "outstanding-vat-actions",
          workflowStepId: "unassigned-payment-log-income",
        }),
      },
      {
        id: "unassigned-payment-not-business-related",
        matchUserMessage: matchesNotBusinessRelatedVatAction,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            `I've kept the ${UNASSIGNED_PAYMENT_DETAILS.amount} payment outside the business records and noted your decision.`,
            "",
            `One action remains: ${REVERSE_CHARGE_ACTION_DETAILS.description.toLowerCase()}`,
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "1 outstanding VAT action",
          cardTimestamp: formatTodayTime(9, 49),
          canvasTitle: "Outstanding VAT actions",
          outstandingVatActions: OUTSTANDING_VAT_ACTIONS_SECOND,
          workflowId: "outstanding-vat-actions",
          workflowStepId: "unassigned-payment-not-business-related",
        }),
      },
      {
        id: "reverse-charge-apply-changes",
        matchUserMessage: matchesApplyReverseChargeChanges,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I've applied reverse-charge VAT treatment to all three purchases.",
            "",
            "Both outstanding VAT actions are now complete, so the return is ready for its final review.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "Outstanding VAT actions complete",
          cardTimestamp: formatTodayTime(9, 51),
          canvasTitle: "Outstanding VAT actions",
          outstandingVatActions: {
            ...OUTSTANDING_VAT_ACTIONS_SECOND,
            remainingCount: 0,
            reverseChargeApplied: true,
          },
          workflowId: "outstanding-vat-actions",
          workflowStepId: "reverse-charge-apply-changes",
        }),
      },
      {
        id: "reverse-charge-ask-accountant",
        matchUserMessage: matchesAskAccountantReverseCharge,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I've checked this as your accountant. Shopify, Canva and Meta Ads are overseas services used by the business, so the reverse charge is the appropriate treatment.",
            "",
            "The entries increase Box 1 and Box 4 by the same amount, so the net VAT impact is £0.00. You can apply the changes.",
          ].join("\n"),
          speaker: PRIYA_SPEAKER,
          cardTitle: "Reverse-charge treatment reviewed",
          cardTimestamp: formatTodayTime(9, 52),
          canvasTitle: "Outstanding VAT actions",
          outstandingVatActions: OUTSTANDING_VAT_ACTIONS_SECOND,
          workflowId: "outstanding-vat-actions",
          workflowStepId: "reverse-charge-ask-accountant",
        }),
      },
      {
        id: "reverse-charge-accountant-apply-changes",
        matchUserMessage: matchesApplyReverseChargeChanges,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I've applied the accountant-reviewed reverse-charge treatment to all three purchases.",
            "",
            "Both outstanding VAT actions are now complete, so the return is ready for its final review.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "Outstanding VAT actions complete",
          cardTimestamp: formatTodayTime(9, 53),
          canvasTitle: "Outstanding VAT actions",
          outstandingVatActions: {
            ...OUTSTANDING_VAT_ACTIONS_SECOND,
            remainingCount: 0,
            reverseChargeApplied: true,
          },
          workflowId: "outstanding-vat-actions",
          workflowStepId: "reverse-charge-accountant-apply-changes",
        }),
      },
    ],
  },
  {
    id: "vat-scheme-comparison",
    label: "Show me the VAT scheme comparison",
    matchUserMessage: (text) => {
      const normalized = normalizeMessage(text);
      return normalized.includes("vat") && normalized.includes("scheme");
    },
    steps: [
      {
        id: "show-vat-scheme-comparison",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I compared your current Standard VAT accounting scheme with Cash Accounting using your recent payment patterns.",
            "",
            `Cash Accounting could improve cash flow and reduce your estimated annual VAT cost by ${VAT_SCHEME_COMPARISON.annualSaving}. Review the comparison on the canvas before deciding.`,
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "VAT scheme comparison",
          cardTimestamp: formatTodayTime(9, 55),
          canvasTitle: "VAT scheme comparison",
          schemeComparison: VAT_SCHEME_COMPARISON,
          workflowId: "vat-scheme-comparison",
          workflowStepId: "show-vat-scheme-comparison",
        }),
      },
      {
        id: "vat-scheme-accept-recommendation",
        matchUserMessage: matchesAcceptRecommendedVatScheme,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I've prepared the switch to Cash Accounting using the recommended effective date.",
            "",
            "Review the scheme change on the canvas before I mark this recommendation as complete.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "Cash Accounting scheme prepared",
          cardTimestamp: formatTodayTime(9, 56),
          canvasTitle: "VAT scheme comparison",
          schemeComparison: VAT_SCHEME_COMPARISON,
          workflowId: "vat-scheme-comparison",
          workflowStepId: "vat-scheme-accept-recommendation",
        }),
      },
      {
        id: "vat-scheme-review-change",
        matchUserMessage: matchesReviewVatSchemeChange,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "The VAT scheme change is reviewed and ready to use from the next eligible period.",
            "",
            "I've marked the recommendation as complete.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "VAT scheme recommendation complete",
          cardTimestamp: formatTodayTime(9, 57),
          canvasTitle: "VAT scheme comparison",
          schemeComparison: VAT_SCHEME_COMPARISON,
          workflowId: "vat-scheme-comparison",
          workflowStepId: "vat-scheme-review-change",
        }),
      },
      {
        id: "vat-scheme-ask-accountant",
        matchUserMessage: matchesAskAccountantVatScheme,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I've reviewed the comparison. Cash Accounting looks appropriate for your current payment profile, but the benefit depends on customers continuing to pay after your invoice dates.",
            "",
            "If you'd rather wait, keep the current scheme and Copilot can flag the recommendation again with your next return.",
          ].join("\n"),
          speaker: PRIYA_SPEAKER,
          cardTitle: "VAT scheme comparison reviewed",
          cardTimestamp: formatTodayTime(9, 58),
          canvasTitle: "VAT scheme comparison",
          schemeComparison: VAT_SCHEME_COMPARISON,
          workflowId: "vat-scheme-comparison",
          workflowStepId: "vat-scheme-ask-accountant",
        }),
      },
      {
        id: "vat-scheme-keep-current",
        matchUserMessage: matchesKeepCurrentVatScheme,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "I've kept Standard VAT accounting as your current scheme and scheduled Copilot to reassess this after your next return.",
            "",
            "The recommendation is complete for now.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "Current VAT scheme retained",
          cardTimestamp: formatTodayTime(9, 59),
          canvasTitle: "VAT scheme comparison",
          schemeComparison: VAT_SCHEME_COMPARISON,
          workflowId: "vat-scheme-comparison",
          workflowStepId: "vat-scheme-keep-current",
        }),
      },
    ],
  },
  {
    id: "review-vat-return",
    label: `Help me review the VAT return for ${MOCK_VAT_PERIOD_LABEL}`,
    matchUserMessage: (text) => {
      const normalised = text.trim().toLowerCase();
      return (
        normalised.includes("vat return") &&
        (normalised.includes("review") || normalised.includes(MOCK_VAT_PERIOD_LABEL.toLowerCase()))
      );
    },
    steps: [
      {
        id: "show-vat-return",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            `I've prepared the VAT return for ${ROSE_AND_RYE_VAT_RETURN.periodLabelLong} and completed the usual checks:`,
            "",
            ...ROSE_AND_RYE_VAT_RETURN.checks.map((check) => `• ${check}`),
            "",
            `Net VAT to pay is ${ROSE_AND_RYE_VAT_RETURN.netVatDue}. The nine-box return is open beside this chat for review.`,
            "",
            "If you're happy with these figures, hit Approve.",
          ].join("\n"),
          speaker: OAK_CO_ACCOUNTANTS_SPEAKER,
          cardTitle: `VAT return ${ROSE_AND_RYE_VAT_RETURN.periodLabel}`,
          cardTimestamp: formatTodayTime(9, 42),
          canvasTitle: `VAT return ${ROSE_AND_RYE_VAT_RETURN.periodLabelLong}`,
          vatReturn: ROSE_AND_RYE_VAT_RETURN,
          workflowId: "review-vat-return",
          workflowStepId: "show-vat-return",
        }),
      },
      {
        id: "submit-vat",
        matchUserMessage: matchesSubmitVat,
        buildAssistantMessage: () => ({
          content: [
            `I've submitted the ${ROSE_AND_RYE_VAT_RETURN.periodLabelLong} VAT return to HMRC.`,
            "",
            `Net VAT of ${ROSE_AND_RYE_VAT_RETURN.netVatDue} is due by ${ROSE_AND_RYE_VAT_RETURN.dueDate}. You'll get a confirmation reference once HMRC accepts the filing.`,
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          workflowId: "review-vat-return",
          workflowStepId: "submit-vat",
        }),
      },
    ],
  },
  {
    id: "morning-admin-workflow",
    label:
      "Continue my morning bookkeeping workflow and help me code the purchase receipts",
    matchUserMessage: matchesMorningAdminWorkflow,
    steps: [
      {
        id: "code-purchase-receipts",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "Last step: four purchase receipts still need coding before they hit the ledgers.",
            "",
            "I've suggested a category for each on the canvas:",
            "• RCP-4412 Flour & Grain Co (£94.80) → Cost of goods sold",
            "• RCP-4418 Dairy Fresh Ltd (£62.40) → Cost of goods sold",
            "• RCP-4425 Pack & Wrap Supplies (£38.50) → Packaging",
            "• RCP-4431 City Office Direct (£24.99) → Office expenses",
            "",
            "Review the suggestions, then reply Confirm categories when you're happy for me to post them.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "Code purchase receipts",
          cardTimestamp: formatTodayTime(9, 5),
          canvasTitle: "Uncoded purchase receipts",
          invoices: MORNING_ADMIN_PURCHASE_RECEIPTS,
          totalRecords: MORNING_ADMIN_PURCHASE_RECEIPT_COUNT,
          workflowId: "morning-admin-workflow",
          workflowStepId: "code-purchase-receipts",
        }),
      },
    ],
  },
  {
    // Bank feed review — processed history first, then the exact live Pending queue.
    id: "bank-transactions-review",
    label: BANK_REVIEW_WORKFLOW_PROMPT,
    matchUserMessage: matchesBankTransactionReview,
    steps: [
      {
        id: "bank-review-summary",
        // Canvas stays shut so the preview card's Open button is the "view them" action
        opensCanvas: false,
        buildAssistantMessage: () => buildBankReviewSummaryMessage(),
      },
      ...buildBankReviewPendingSteps(),
    ],
  },
  {
    id: "chase-overdue-invoices",
    label: CHASE_OVERDUE_WORKFLOW_PROMPT,
    matchUserMessage: matchesChaseOverdueInvoicesWorkflow,
    steps: [
      {
        id: "show-overdue-invoices",
        opensCanvas: false,
        buildAssistantMessage: () => buildChaseOverdueInvoicesMessage(),
      },
      {
        id: "draft-payment-reminder-template",
        matchUserMessage: matchesDraftPaymentReminderTemplate,
        buildAssistantMessage: () => ({
          content: "Payment reminder template drafted. Review the subject and message below, then save the template.",
          speaker: COPILOT_SPEAKER,
          workflowId: "chase-overdue-invoices",
          workflowStepId: "email-invoice-draft",
          emailDraft: buildPaymentReminderTemplateDraft(),
        }),
      },
      {
        id: "save-payment-reminder-template",
        matchUserMessage: matchesSavePaymentReminderTemplate,
        buildAssistantMessage: () => ({
          // PROTOTYPE: the edited template is retained in the chat only; no scheduler is updated.
          content: "Payment reminder template saved for this conversation.",
          speaker: COPILOT_SPEAKER,
          workflowId: "chase-overdue-invoices",
          workflowStepId: "payment-reminder-template-saved",
        }),
        resolveNextWorkflowState: () => ({
          workflowId: "chase-overdue-invoices",
          stepIndex: getWorkflowStepIndex("chase-overdue-invoices", "chase-personalised-continue"),
        }),
      },
      {
        id: "choose-chase-style",
        matchUserMessage: matchesBeginChaseDraft,
        opensQuickPick: CHASE_OVERDUE_QUICK_PICK,
      },
      {
        id: "chase-generic-draft",
        matchUserMessage: matchesGenericChaseChoice,
        buildAssistantMessage: (userText, workflowState) => {
          const { extraNote } = parseChaseQuickPickAnswers(userText);
          const customers = getChaseCustomers(workflowState?.chaseInvoiceIds);
          const selectionAcknowledgement = buildChaseSelectionAcknowledgement(customers);

          return {
            content: [
              selectionAcknowledgement,
              customers.length === 1
                ? "I've drafted one friendly reminder for the selected invoice."
                : "I've drafted one friendly reminder covering the selected overdue invoices. The same wording will go to each customer separately.",
              "",
              "Review it below, edit if needed, then send.",
            ]
              .filter(Boolean)
              .join("\n"),
            speaker: COPILOT_SPEAKER,
            workflowId: "chase-overdue-invoices",
            workflowStepId: "email-invoice-draft",
            emailDraft: buildGenericOverdueChaseEmailDraft([...customers], extraNote),
          };
        },
      },
      {
        id: "chase-generic-send",
        matchUserMessage: matchesSendInvoiceEmail,
        buildAssistantMessage: (_userText, workflowState) => {
          const customers = getChaseCustomers(workflowState?.chaseInvoiceIds);

          return {
            content: [
              `Payment reminders are on their way to ${customers.map((customer) => customer.customer).join(", ")}.`,
              "",
              "I'll surface any replies in your inbox and update each invoice when customers pay.",
            ].join("\n"),
            speaker: COPILOT_SPEAKER,
            workflowId: "chase-overdue-invoices",
            workflowStepId: "chase-complete",
          };
        },
      },
      {
        id: "chase-selected-invoice-draft",
        matchUserMessage: (text) => Boolean(getSingleChaseCustomer(text)),
        buildAssistantMessage: (userText) => {
          const customer = getSingleChaseCustomer(userText);
          return customer
            ? buildPersonalisedChaseDraftMessage(customer, "", [customer])
            : { content: "Select an overdue invoice to draft its reminder." };
        },
        resolveNextWorkflowState: (_activeWorkflow, userText, stepIndex) => ({
          workflowId: "chase-overdue-invoices",
          stepIndex,
          chaseInvoiceIds: parseChaseInvoiceIdsFromMessage(userText) ?? undefined,
          personalisedChaseIndex: 0,
        }),
      },
      {
        id: "chase-personalised-draft",
        matchUserMessage: matchesPersonalisedChaseChoice,
        buildAssistantMessage: (userText, workflowState) => {
          const customers = getChaseCustomers(workflowState?.chaseInvoiceIds);
          const index = workflowState?.personalisedChaseIndex ?? 0;
          const selectionAcknowledgement = buildChaseSelectionAcknowledgement(customers);
          const draft = buildPersonalisedChaseDraftMessage(
            customers[index],
            userText,
            customers,
          );

          if (!selectionAcknowledgement) {
            return draft;
          }

          return {
            ...draft,
            content: `${selectionAcknowledgement}${draft.content}`,
          };
        },
      },
      {
        id: "chase-personalised-send",
        matchUserMessage: matchesSendInvoiceEmail,
        buildAssistantMessage: (_userText, workflowState) =>
          buildPersonalisedChaseSendMessage(workflowState),
        resolveNextWorkflowState: (activeWorkflow, _userText, stepIndex) => {
          const customers = getChaseCustomers(activeWorkflow.chaseInvoiceIds);
          const index = activeWorkflow.personalisedChaseIndex ?? 0;
          const nextIndex = index + 1;

          return {
            workflowId: "chase-overdue-invoices",
            stepIndex,
            chaseInvoiceIds: activeWorkflow.chaseInvoiceIds,
            personalisedChaseIndex:
              nextIndex < customers.length ? nextIndex : index,
          };
        },
      },
      {
        id: "chase-personalised-continue",
        matchUserMessage: matchesContinueNextChaseReminder,
        buildAssistantMessage: (_userText, workflowState) => {
          const customers = getChaseCustomers(workflowState?.chaseInvoiceIds);
          const index = workflowState?.personalisedChaseIndex ?? 0;

          return buildPersonalisedChaseDraftMessage(
            customers[index],
            "",
            customers,
          );
        },
        resolveNextWorkflowState: (activeWorkflow) =>
          buildChaseWorkflowState(
            getWorkflowStepIndex("chase-overdue-invoices", "chase-personalised-draft"),
            activeWorkflow,
          ),
      },
    ],
  },
  {
    id: "daily-health-brief",
    label: `Show me the daily business brief for ${ROSE_AND_RYE_BUSINESS_HEALTH.briefDateShort}`,
    matchUserMessage: (text) => {
      const normalised = text.trim().toLowerCase();
      // Catch "Show my daily briefing" and related business-health prompts.
      if (
        normalised.includes("daily briefing") ||
        normalised.includes("daily brief") ||
        normalised.includes("business briefing") ||
        normalised.includes("business brief")
      ) {
        return true;
      }
      return (
        (normalised.includes("business") || normalised.includes("brief")) &&
        (normalised.includes("brief") ||
          normalised.includes("dashboard") ||
          normalised.includes("daily"))
      );
    },
    steps: [
      {
        id: "show-health-brief",
        opensCanvas: true,
        buildAssistantMessage: () => {
          const health = ROSE_AND_RYE_BUSINESS_HEALTH;
          return {
            // Chat answers the ask; detail lives in the open briefing + card.
            content: [
              `Here's your daily briefing for ${health.briefDateShort}.`,
              "",
              `${BANK_REVIEW_PENDING_COUNT} bank transactions need review, cash is at ${health.totalCash}, and there are overdue invoices, bills due this week, and a VAT return still to submit.`,
            ].join("\n"),
            speaker: COPILOT_SPEAKER,
            cardTitle: BUSINESS_HEALTH_BRIEFING_TITLE,
            cardTimestamp: formatTodayTime(8, 15),
            canvasTitle: BUSINESS_HEALTH_BRIEFING_TITLE,
            businessHealth: health,
            workflowId: "daily-health-brief",
            workflowStepId: "show-health-brief",
          };
        },
      },
      {
        id: "review-pending-transactions",
        matchUserMessage: matchesReviewPendingTransactions,
        opensCanvas: true,
        buildAssistantMessage: () => buildBankReviewSummaryMessage(),
        handoffWorkflowState: {
          workflowId: "bank-transactions-review",
          stepIndex: 0,
        },
      },
      {
        id: "chase-overdue-invoices",
        matchUserMessage: matchesChaseOverdueInvoices,
        opensCanvas: false,
        buildAssistantMessage: () => buildChaseOverdueInvoicesMessage(),
        handoffWorkflowState: {
          workflowId: "chase-overdue-invoices",
          stepIndex: 0,
        },
      },
      {
        id: "pay-bills",
        matchUserMessage: matchesPayBills,
        buildAssistantMessage: () => {
          const { payablesDueSoon, totalPayablesDueSoon } =
            ROSE_AND_RYE_BUSINESS_HEALTH;
          const billLines = payablesDueSoon.map(
            (row) => `• ${row.supplier} ${row.amount} (due ${row.dueDate})`,
          );

          return {
            content: [
              `A payment run for ${payablesDueSoon.length} bills due soon (${totalPayablesDueSoon}) is ready to review:`,
              "",
              ...billLines,
              "",
              "Approve the run from Bills when ready to pay.",
            ].join("\n"),
            speaker: COPILOT_SPEAKER,
            workflowId: "daily-health-brief",
            workflowStepId: "pay-bills",
          };
        },
      },
      {
        id: "review-vat-return",
        matchUserMessage: matchesReviewVatReturnFollowUp,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            `The VAT return for ${ROSE_AND_RYE_VAT_RETURN.periodLabelLong} is ready to review.`,
            "",
            ...ROSE_AND_RYE_VAT_RETURN.checks.map((check) => `• ${check}`),
            "",
            `Net VAT to pay is ${ROSE_AND_RYE_VAT_RETURN.netVatDue}, due ${ROSE_AND_RYE_VAT_RETURN.dueDate}. The nine-box return is open beside this chat.`,
            "",
            "When you're happy with the figures, choose Submit VAT below.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: `VAT return ${ROSE_AND_RYE_VAT_RETURN.periodLabel}`,
          cardTimestamp: formatTodayTime(9, 42),
          canvasTitle: `VAT return ${ROSE_AND_RYE_VAT_RETURN.periodLabelLong}`,
          vatReturn: ROSE_AND_RYE_VAT_RETURN,
          workflowId: "daily-health-brief",
          workflowStepId: "review-vat-return",
        }),
      },
      {
        id: "submit-vat",
        matchUserMessage: matchesSubmitVat,
        buildAssistantMessage: () => ({
          content: [
            `I've submitted the ${ROSE_AND_RYE_VAT_RETURN.periodLabelLong} VAT return to HMRC.`,
            "",
            `Net VAT of ${ROSE_AND_RYE_VAT_RETURN.netVatDue} is due by ${ROSE_AND_RYE_VAT_RETURN.dueDate}. You'll get a confirmation reference once HMRC accepts the filing.`,
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          workflowId: "daily-health-brief",
          workflowStepId: "submit-vat",
        }),
      },
    ],
  },
  {
    id: "paying-suppliers",
    label: "Review the Anderton Fuels payment hold",
    matchUserMessage: matchesPayingSuppliers,
    steps: [
      {
        id: "flag-anderton-fuels-hold",
        buildAssistantMessage: () => ({
          content: ANDERTON_FUELS_HOLD_MESSAGE,
          workflowId: "paying-suppliers",
          workflowStepId: "flag-anderton-fuels-hold",
        }),
      },
      {
        id: "send-verification-email",
        matchUserMessage: matchesSendSupplierEmail,
        buildAssistantMessage: () => ({
          content: `A verification email has been sent to ${ANDERTON_FUELS_EMAIL} (the address on file, not the one in yesterday's email). Payment stays on hold until Confirmation of Payee matches their known account name.`,
          workflowId: "paying-suppliers",
          workflowStepId: "send-verification-email",
        }),
      },
      {
        id: "keep-on-hold",
        matchUserMessage: matchesKeepSupplierPaymentOnHold,
        buildAssistantMessage: () => ({
          content:
            "Anderton Fuels stays on hold. Payment won't be released and bank details won't be updated until it's confirmed safe to proceed.",
          workflowId: "paying-suppliers",
          workflowStepId: "keep-on-hold",
        }),
      },
      {
        id: "unblock-payment",
        matchUserMessage: matchesUnblockSupplierPayment,
        buildAssistantMessage: () => ({
          content:
            "Payment hold for Anderton Fuels has been removed. Bank details from yesterday's email remain unverified. Confirmation of Payee still does not match. Proceed with caution.",
          workflowId: "paying-suppliers",
          workflowStepId: "unblock-payment",
        }),
      },
    ],
  },
  {
    id: "vat-registration-threshold",
    label: VAT_REGISTRATION_THRESHOLD_TITLE,
    matchUserMessage: (text) => {
      const normalised = text.trim().toLowerCase();
      return (
        normalised.includes("vat") &&
        (normalised.includes("threshold") ||
          normalised.includes("registration") ||
          normalised.includes("90000") ||
          normalised.includes("90,000"))
      );
    },
    steps: [
      {
        id: "advise-threshold",
        buildAssistantMessage: () => ({
          content: VAT_REGISTRATION_THRESHOLD_MESSAGE,
          speaker: COPILOT_SPEAKER,
          workflowId: "vat-registration-threshold",
          workflowStepId: "advise-threshold",
        }),
      },
      {
        id: "prepare-registration",
        matchUserMessage: matchesPrepareVatRegistration,
        buildAssistantMessage: () => ({
          content: [
            "A VAT registration pack and pricing impact summary are ready to review.",
            "",
            "• Draft registration for HMRC (effective date options through November)",
            "• Pricing impact: +20% on sales to non-VAT customers if you register now",
            "• Cash-flow note: you'll reclaim VAT on purchases once registered",
            "",
            "Say when you'd like to file, or ask to adjust the effective date.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          workflowId: "vat-registration-threshold",
          workflowStepId: "prepare-registration",
        }),
      },
    ],
  },
  {
    id: "belmont-quote-follow-up",
    label: BELMONT_QUOTE_TITLE,
    matchUserMessage: (text) => {
      const normalised = text.trim().toLowerCase();
      return (
        normalised.includes("belmont") ||
        (normalised.includes("quote") &&
          (normalised.includes("follow") ||
            normalised.includes("sweetener") ||
            normalised.includes("7400") ||
            normalised.includes("7,400")))
      );
    },
    steps: [
      {
        id: "show-belmont-quote",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: BELMONT_QUOTE_MESSAGE,
          speaker: COPILOT_SPEAKER,
          cardTitle: "Sales quote SQ-1904",
          cardTimestamp: formatTodayTime(11, 20),
          canvasTitle: "Sales quote SQ-1904",
          invoiceDocument: BELMONT_QUOTE,
          workflowId: "belmont-quote-follow-up",
          workflowStepId: "show-belmont-quote",
        }),
      },
      {
        id: "send-belmont-follow-up",
        matchUserMessage: matchesBelmontFollowUp,
        buildAssistantMessage: () => ({
          content: [
            "A follow-up has been sent to events@belmonthotel.co.uk referencing quote SQ-1904 (£7,400.00).",
            "",
            "It notes the quote has been open for ten days and asks whether they'd like to proceed or need any changes before Friday.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          workflowId: "belmont-quote-follow-up",
          workflowStepId: "send-belmont-follow-up",
        }),
      },
      {
        id: "apply-belmont-sweetener",
        matchUserMessage: matchesBelmontApplySweetener,
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content: [
            "A 5% sweetener (£370) has been applied to quote SQ-1904. The new total is £7,030.00, valid until Friday.",
            "",
            "The updated quote is open on the canvas. Say if you'd like this sent to Belmont.",
          ].join("\n"),
          speaker: COPILOT_SPEAKER,
          cardTitle: "Sales quote SQ-1904 with 5% sweetener",
          cardTimestamp: formatTodayTime(11, 22),
          canvasTitle: "Sales quote SQ-1904",
          invoiceDocument: BELMONT_QUOTE_WITH_SWEETENER,
          workflowId: "belmont-quote-follow-up",
          workflowStepId: "apply-belmont-sweetener",
        }),
      },
    ],
  },
  {
    id: "draft-invoice-si-2851",
    label: "Help me with draft sales invoice SI-2851",
    matchUserMessage: (text) => {
      const normalised = text.trim().toLowerCase();
      return (
        normalised.includes("si-2851") ||
        (normalised.includes("greenwich deli") && normalised.includes("invoice"))
      );
    },
    steps: [
      {
        id: "show-draft-invoice-si-2851",
        opensCanvas: true,
        buildAssistantMessage: () => {
          const invoice = INVOICE_DOCUMENTS["SI-2851"];
          return {
            content: [
              `I've opened draft sales invoice ${invoice.invoiceNumber} for ${invoice.billTo.name}.`,
              "",
              `The total is ${invoice.total} including VAT. It's ready to review on the canvas. Just say if you'd like to edit, send, or attach anything.`,
            ].join("\n"),
            speaker: COPILOT_SPEAKER,
            cardTitle: "Draft Sales Invoice",
            cardTimestamp: formatTodayTime(9, 40),
            canvasTitle: "Draft Sales Invoice",
            invoiceDocument: invoice,
            workflowId: "draft-invoice-si-2851",
            workflowStepId: "show-draft-invoice-si-2851",
          };
        },
      },
    ],
  },
  {
    id: "profit-trend-6-months",
    label: PROFIT_TREND_USER_PROMPT,
    matchUserMessage: matchesProfitTrendPrompt,
    steps: [
      {
        id: "show-profit-trend",
        // Inline chart in chat — no side canvas
        buildAssistantMessage: () => ({
          content: "",
          speaker: COPILOT_SPEAKER,
          profitTrend: { variant: "initial" },
          workflowId: "profit-trend-6-months",
          workflowStepId: "show-profit-trend",
        }),
      },
      {
        id: "explain-profit-increase",
        matchUserMessage: matchesProfitTrendWhy,
        buildAssistantMessage: () => ({
          content: "",
          speaker: COPILOT_SPEAKER,
          profitTrend: { variant: "follow-up" },
          workflowId: "profit-trend-6-months",
          workflowStepId: "explain-profit-increase",
        }),
      },
    ],
  },
];

export function getWorkflowStepIndex(
  workflowId: CopilotWorkflowId,
  stepId: string
): number {
  const workflow = getWorkflowById(workflowId);
  if (!workflow) {
    return -1;
  }
  return workflow.steps.findIndex((step) => step.id === stepId);
}

export function findWorkflowForMessage(text: string): CopilotWorkflowDefinition | undefined {
  return COPILOT_WORKFLOWS.find((workflow) => workflow.matchUserMessage(text));
}

export function getWorkflowById(id: CopilotWorkflowId): CopilotWorkflowDefinition | undefined {
  return COPILOT_WORKFLOWS.find((workflow) => workflow.id === id);
}

type WorkflowStepResult = {
  assistantMessage?: Omit<CopilotMessage, "role">;
  opensCanvas: boolean;
  opensQuickPick?: CopilotQuickPickConfig;
  nextWorkflowState: ActiveWorkflowState | null;
};

type WorkflowResolveOptions = {
  selectedInvoiceIds?: readonly string[];
};

/** Resolve the assistant reply for the current workflow turn */
export function resolveWorkflowStep(
  activeWorkflow: ActiveWorkflowState,
  userText: string,
  options: WorkflowResolveOptions = {},
): WorkflowStepResult | null {
  const workflow = getWorkflowById(activeWorkflow.workflowId);
  if (!workflow) {
    return null;
  }

  // Daily briefing follow-ups are independent — always scan from the first
  // actionable step so Pay bills still works after Chase, and vice versa.
  const scanFrom =
    workflow.id === "daily-health-brief" ||
    (workflow.id === "chase-overdue-invoices" && getSingleChaseCustomer(userText))
      ? 1
      : activeWorkflow.stepIndex + 1;

  // Follow-up actions (e.g. Email invoice vs Apply discount) are not always sequential —
  // scan remaining steps and run the first one that matches the user's message.
  for (let stepIndex = scanFrom; stepIndex < workflow.steps.length; stepIndex++) {
    const step = workflow.steps[stepIndex];

    if (step.matchUserMessage) {
      if (!step.matchUserMessage(userText)) {
        continue;
      }
    } else if (stepIndex !== activeWorkflow.stepIndex + 1) {
      // Steps without a matcher only run as the immediate next step in a linear flow.
      continue;
    }

    return {
      assistantMessage: step.buildAssistantMessage?.(userText, activeWorkflow),
      opensCanvas: step.opensCanvas ?? false,
      opensQuickPick: step.opensQuickPick,
      nextWorkflowState:
        step.resolveNextWorkflowState?.(activeWorkflow, userText, stepIndex) ??
        step.handoffWorkflowState ??
        {
          workflowId: workflow.id,
          // Keep the brief as the anchor so other suggested actions stay available
          stepIndex: workflow.id === "daily-health-brief" ? 0 : stepIndex,
          ...(workflow.id === "chase-overdue-invoices"
            ? {
                chaseInvoiceIds:
                  step.id === "choose-chase-style"
                    ? resolveChaseInvoiceIds(userText, options.selectedInvoiceIds)
                    : activeWorkflow.chaseInvoiceIds,
                personalisedChaseIndex:
                  step.id === "choose-chase-style"
                    ? 0
                    : activeWorkflow.personalisedChaseIndex,
              }
            : {}),
        },
    };
  }

  return null;
}

/** Begin a workflow from the user's opening message */
export function startWorkflow(
  workflow: CopilotWorkflowDefinition,
  userText: string
): WorkflowStepResult | null {
  const step = workflow.steps[0];
  if (!step) {
    return null;
  }

  return {
    assistantMessage: step.buildAssistantMessage?.(userText),
    opensCanvas: step.opensCanvas ?? false,
    opensQuickPick: step.opensQuickPick,
    nextWorkflowState: {
      workflowId: workflow.id,
      stepIndex: 0,
    },
  };
}

export function workflowHasMoreSteps(
  workflowId: CopilotWorkflowId,
  stepIndex: number
): boolean {
  const workflow = getWorkflowById(workflowId);
  if (!workflow) {
    return false;
  }
  return stepIndex + 1 < workflow.steps.length;
}

/** PROTOTYPE: v3 morning bookkeeping — Copilot-led workflow; user reviews and approves each step */
function buildMorningAdminSeededState(): CopilotChatSeededState {
  const workflowId: CopilotWorkflowId = "morning-admin-workflow";
  const userPrompt =
    "Continue my morning bookkeeping workflow and help me code the purchase receipts";

  const messages: CopilotMessage[] = [
    { role: "user", content: userPrompt },
    {
      role: "assistant",
      speaker: COPILOT_SPEAKER,
      content: [
        "I'll run through what's left on your morning bookkeeping workflow — you review each step and confirm any actions.",
        "",
        "First: five bank lines on Barclays Business Current are unmatched. Open the table on the canvas.",
        "",
        "I need a little more from you before I can post the matches:",
        "• TX-77291 (£1,847.50 Stripe payout) — which card takings or sales batch should this settle?",
        "• TX-77304 (£420.00 Flour & Grain Co) — which purchase invoice or PINV reference?",
        "• TX-77318 (£186.40 HMRC) — which VAT or tax ledger account should this hit?",
        "• TX-77329 (£156.75 Dairy Fresh Ltd) — which purchase invoice or PINV reference?",
        "• TX-77341 (£312.00 Whisk & Whip Cafe) — which sales invoice should this settle?",
        "",
        "Reply with the details for each line and I'll reconcile them.",
      ].join("\n"),
      cardTitle: "5 unmatched transactions",
      cardTimestamp: formatTodayTime(8, 12),
      canvasTitle: "Unmatched bank transactions",
      invoices: MORNING_ADMIN_UNMATCHED_BANK_LINES,
      totalRecords: 5,
      workflowId,
      workflowStepId: "match-transactions",
    },
    {
      role: "user",
      content: [
        "TX-77291 — match to card takings batch 24 Jul (Stripe settlement for the shop tills).",
        "TX-77304 — PINV-8821 from Flour & Grain Co.",
        "TX-77318 — post to VAT on account; it's the Q1 payment on account to HMRC.",
        "TX-77329 — PINV-8834 from Dairy Fresh Ltd.",
        "TX-77341 — INV-1042 to Whisk & Whip Cafe.",
      ].join("\n"),
    },
    {
      role: "assistant",
      speaker: COPILOT_SPEAKER,
      content: [
        "Thanks — I've matched all five on Barclays Business Current:",
        "• TX-77291 → card takings batch 24 Jul",
        "• TX-77304 → purchase PINV-8821 (Flour & Grain Co)",
        "• TX-77318 → VAT on account (Q1 payment on account)",
        "• TX-77329 → purchase PINV-8834 (Dairy Fresh Ltd)",
        "• TX-77341 → sales INV-1042 (Whisk & Whip Cafe)",
        "",
        "They're cleared from the unmatched queue.",
      ].join("\n"),
      workflowId,
      workflowStepId: "match-transactions-complete",
    },
    {
      role: "assistant",
      speaker: COPILOT_SPEAKER,
      content: [
        `Next: three customer invoices are overdue — Whisk & Whip, The Cookie Jar, and Savory Sweets (${MORNING_ADMIN_OVERDUE_INVOICE_TOTAL} outstanding). I've drafted polite payment reminders for each.`,
        "",
        "Review the customers on the canvas. Reply Send reminders when you want me to email them.",
      ].join("\n"),
      cardTitle: "Overdue invoices to chase",
      cardTimestamp: formatTodayTime(8, 24),
      canvasTitle: "Overdue customer invoices",
      invoices: buildMorningAdminOverdueInvoiceRows(),
      totalRecords: MORNING_ADMIN_OVERDUE_INVOICE_COUNT,
      workflowId,
      workflowStepId: "chase-overdue",
    },
    {
      role: "user",
      content: "Send reminders.",
    },
    {
      role: "assistant",
      speaker: COPILOT_SPEAKER,
      content:
        "Reminders are sent. I'll surface any replies in your inbox and update the invoice status when customers respond.",
      workflowId,
      workflowStepId: "chase-overdue-complete",
    },
    {
      role: "assistant",
      speaker: COPILOT_SPEAKER,
      content: [
        "Last step: four purchase receipts still need coding before they hit the ledgers.",
        "",
        "I've suggested a category for each on the canvas:",
        "• RCP-4412 Flour & Grain Co (£94.80) → Cost of goods sold",
        "• RCP-4418 Dairy Fresh Ltd (£62.40) → Cost of goods sold",
        "• RCP-4425 Pack & Wrap Supplies (£38.50) → Packaging",
        "• RCP-4431 City Office Direct (£24.99) → Office expenses",
        "",
        "Review the suggestions, then reply Confirm categories when you're happy for me to post them.",
      ].join("\n"),
      cardTitle: "Code purchase receipts",
      cardTimestamp: formatTodayTime(9, 5),
      canvasTitle: "Uncoded purchase receipts",
      invoices: MORNING_ADMIN_PURCHASE_RECEIPTS,
      totalRecords: MORNING_ADMIN_PURCHASE_RECEIPT_COUNT,
      workflowId,
      workflowStepId: "code-purchase-receipts",
    },
  ];

  const receiptsCanvasIndex = messages.findIndex(
    (message) =>
      message.role === "assistant" && message.workflowStepId === "code-purchase-receipts",
  );

  return {
    messages,
    activeWorkflow: {
      workflowId,
      stepIndex: 0,
    },
    canvasMessageIndex: receiptsCanvasIndex >= 0 ? receiptsCanvasIndex : messages.length - 1,
  };
}

/** Infer workflow position from the latest message carrying workflow metadata. */
export function inferActiveWorkflowFromMessages(
  messages: CopilotMessage[],
): ActiveWorkflowState | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (!message.workflowId || !message.workflowStepId) {
      continue;
    }
    const stepIndex = getWorkflowStepIndex(message.workflowId, message.workflowStepId);
    if (stepIndex >= 0) {
      return { workflowId: message.workflowId, stepIndex };
    }
  }
  return null;
}

/** PROTOTYPE: resume a workflow mid-thread — used when Agent Hub tasks open Copilot */
export function buildSeededChatForWorkflow(
  workflowId: CopilotWorkflowId
): CopilotChatSeededState | null {
  const workflow = getWorkflowById(workflowId);
  if (!workflow) {
    return null;
  }

  if (workflowId === "create-invoice-canny-cakes") {
    const userPrompt = workflow.label;
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(userPrompt);
    if (!assistantPayload) {
      return null;
    }

    const messages: CopilotMessage[] = [
      { role: "assistant", ...assistantPayload },
    ];

    return {
      messages,
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 0,
    };
  }

  if (workflowId === "morning-admin-workflow") {
    return buildMorningAdminSeededState();
  }

  if (
    workflowId === "outstanding-vat-actions" ||
    workflowId === "vat-scheme-comparison"
  ) {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [{ role: "assistant", ...assistantPayload }],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 0,
    };
  }

  if (workflowId === "review-vat-return") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    const messages: CopilotMessage[] = [{ role: "assistant", ...assistantPayload }];

    return {
      messages,
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 0,
    };
  }

  if (workflowId === "daily-health-brief") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [
        { role: "user", content: workflow.label },
        { role: "assistant", ...assistantPayload },
      ],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 1,
    };
  }

  if (workflowId === "paying-suppliers") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [{ role: "assistant", ...assistantPayload }],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
    };
  }

  if (workflowId === "vat-registration-threshold") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [{ role: "assistant", ...assistantPayload }],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
    };
  }

  if (workflowId === "belmont-quote-follow-up") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [{ role: "assistant", ...assistantPayload }],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 0,
    };
  }

  if (workflowId === "draft-invoice-si-2851") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [{ role: "assistant", ...assistantPayload }],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 0,
    };
  }

  if (workflowId === "bank-transactions-review") {
    const step = workflow.steps[0];
    const assistantPayload = step.buildAssistantMessage?.(workflow.label);
    if (!assistantPayload) {
      return null;
    }

    return {
      messages: [{ role: "assistant", ...assistantPayload }],
      activeWorkflow: {
        workflowId,
        stepIndex: 0,
      },
      canvasMessageIndex: 0,
    };
  }

  return null;
}

export type OutstandingVatHandoffStage = "awaiting" | "replied";

/** Resume Rose ↔ Priya VAT thread when no live chat snapshot exists yet. */
export function buildOutstandingVatHandoffSeededState(
  stage: OutstandingVatHandoffStage,
): CopilotChatSeededState | null {
  const base = buildSeededChatForWorkflow("outstanding-vat-actions");
  if (!base?.activeWorkflow) {
    return null;
  }

  const askPriya = resolveWorkflowStep(base.activeWorkflow, ASK_PRIYA_VAT_ACTION_LABEL);
  if (!askPriya?.assistantMessage || !askPriya.nextWorkflowState) {
    return base;
  }

  const messages: CopilotMessage[] = [
    ...base.messages,
    { role: "assistant", ...askPriya.assistantMessage },
  ];
  let activeWorkflow = askPriya.nextWorkflowState;

  if (stage === "awaiting") {
    return { messages, activeWorkflow };
  }

  const priyaReply = resolveWorkflowStep(
    activeWorkflow,
    RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL,
  );
  if (!priyaReply?.assistantMessage || !priyaReply.nextWorkflowState) {
    return { messages, activeWorkflow };
  }

  messages.push({ role: "assistant", ...priyaReply.assistantMessage });
  activeWorkflow = priyaReply.nextWorkflowState;

  return {
    messages,
    activeWorkflow,
    canvasMessageIndex: messages.length - 1,
  };
}
