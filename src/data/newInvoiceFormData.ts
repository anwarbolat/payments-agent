// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockAddDays, mockNow } from "../utils/mockDates";
import { findLastInvoiceForCustomer, type PreviousInvoice } from "./previousInvoicesData";

/** One editable row on the New invoice form. Strings so the form fields stay controlled. */
export type NewInvoiceLineItem = {
  description: string;
  quantity: string;
  unitPrice: string;
};

/** Prefill payload for `/invoices/new` from Copilot (or other entry points). */
export type NewInvoiceDraft = {
  customerName: string;
  customerEmail: string;
  billingAddressLine1: string;
  billingCity: string;
  billingPostcode: string;
  billingCountry: string;
  lineItems: NewInvoiceLineItem[];
  dueDate: string;
  notes: string;
  /** Set when Copilot copied this draft from an earlier invoice (e.g. "SI-2866"). */
  duplicatedFromInvoiceNumber?: string;
};

export const NEW_INVOICE_DRAFT_LOCATION_STATE_KEY = "newInvoiceDraft";

export const NEW_INVOICE_ADDRESS_COUNTRIES = [
  { value: "GB", text: "United Kingdom" },
  { value: "IE", text: "Ireland" },
  { value: "US", text: "United States" },
  { value: "FR", text: "France" },
  { value: "DE", text: "Germany" },
] as const;

const COUNTRY_ALIASES: Record<string, string> = {
  gb: "GB",
  uk: "GB",
  "united kingdom": "GB",
  england: "GB",
  ie: "IE",
  ireland: "IE",
  us: "US",
  usa: "US",
  "united states": "US",
  fr: "FR",
  france: "FR",
  de: "DE",
  germany: "DE",
};

/** Known product unit prices for prototype item parsing (GBP). */
const KNOWN_UNIT_PRICES: ReadonlyArray<{ match: string; unitPrice: string }> = [
  { match: "croissant", unitPrice: "2.75" },
  { match: "sourdough", unitPrice: "4.50" },
  { match: "consultation", unitPrice: "95.00" },
  { match: "delivery", unitPrice: "12.00" },
];

export function emptyNewInvoiceLineItem(): NewInvoiceLineItem {
  return { description: "", quantity: "1", unitPrice: "" };
}

export function emptyNewInvoiceDraft(): NewInvoiceDraft {
  return {
    customerName: "",
    customerEmail: "",
    billingAddressLine1: "",
    billingCity: "",
    billingPostcode: "",
    billingCountry: "GB",
    lineItems: [emptyNewInvoiceLineItem()],
    dueDate: "",
    notes: "",
  };
}

function lineItemHasEnteredData(item: NewInvoiceLineItem): boolean {
  return Boolean(
    item.description.trim() ||
      item.unitPrice.trim() ||
      (item.quantity.trim() !== "" && item.quantity.trim() !== "1"),
  );
}

/** Line items with something typed in — blank placeholder rows are ignored. */
export function getFilledLineItems(draft: NewInvoiceDraft): NewInvoiceLineItem[] {
  return draft.lineItems.filter(lineItemHasEnteredData);
}

export function newInvoiceDraftHasEnteredData(draft: NewInvoiceDraft): boolean {
  return Boolean(
    draft.customerName.trim() ||
      draft.customerEmail.trim() ||
      draft.billingAddressLine1.trim() ||
      draft.billingCity.trim() ||
      draft.billingPostcode.trim() ||
      getFilledLineItems(draft).length > 0 ||
      draft.dueDate.trim() ||
      draft.notes.trim(),
  );
}

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[£,\s]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

/** Quantity × unit price, in pounds. Blank or invalid fields count as zero. */
export function getLineItemTotal(item: NewInvoiceLineItem): number {
  return Math.round(parseAmount(item.quantity) * parseAmount(item.unitPrice) * 100) / 100;
}

export function getNewInvoiceSubtotal(draft: NewInvoiceDraft): number {
  const pence = draft.lineItems.reduce(
    (total, item) => total + Math.round(getLineItemTotal(item) * 100),
    0,
  );
  return pence / 100;
}

const GBP = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
});

export function formatInvoiceGbp(amount: number): string {
  return GBP.format(amount);
}

export type NewInvoiceDraftDisplayRow = {
  label: string;
  value: string;
};

function formatLineItemSummary(item: NewInvoiceLineItem): string {
  const quantity =
    item.quantity.trim() && item.quantity.trim() !== "1" ? `${item.quantity.trim()} × ` : "";
  const unitPrice = item.unitPrice.trim() ? ` at £${item.unitPrice.trim()}` : "";
  return `${quantity}${item.description.trim()}${unitPrice}`;
}

/**
 * Line items for the Copilot pod when there are several — one line each, plus
 * the subtotal so the numbers can be checked at a glance.
 */
export function getNewInvoiceDraftLineItemLines(draft: NewInvoiceDraft): string[] {
  const items = getFilledLineItems(draft).filter((item) => item.description.trim());
  if (items.length < 2) return [];
  return [
    ...items.map(formatLineItemSummary),
    `Subtotal ${formatInvoiceGbp(getNewInvoiceSubtotal(draft))}`,
  ];
}

/** Rows for the Copilot expandable invoice pod — only fields that were prefilled. */
export function getNewInvoiceDraftDisplayRows(draft: NewInvoiceDraft): NewInvoiceDraftDisplayRow[] {
  const rows: NewInvoiceDraftDisplayRow[] = [];

  if (draft.duplicatedFromInvoiceNumber) {
    rows.push({ label: "Copied from", value: draft.duplicatedFromInvoiceNumber });
  }
  if (draft.customerName.trim()) {
    rows.push({ label: "Customer name", value: draft.customerName.trim() });
  }
  if (draft.customerEmail.trim()) {
    rows.push({ label: "Email", value: draft.customerEmail.trim() });
  }

  const addressParts = [
    draft.billingAddressLine1.trim(),
    draft.billingCity.trim(),
    draft.billingPostcode.trim(),
  ].filter(Boolean);

  if (addressParts.length > 0) {
    rows.push({ label: "Billing address", value: addressParts.join(", ") });
  }

  const describedItems = getFilledLineItems(draft).filter((item) => item.description.trim());
  if (describedItems.length === 1) {
    rows.push({ label: "Line items", value: formatLineItemSummary(describedItems[0]) });
  }

  if (draft.dueDate.trim()) {
    rows.push({ label: "Due date", value: draft.dueDate.trim() });
  }
  if (draft.notes.trim()) {
    rows.push({ label: "Notes", value: draft.notes.trim() });
  }

  return rows;
}

function stripCreateInvoicePrefix(content: string): string {
  return content
    .replace(/^\/create-invoice\s+/i, "")
    .replace(/^please\s+/i, "")
    .trim();
}

function capitaliseWords(value: string): string {
  return value
    .split(/\s+/)
    .map((word) => {
      if (!word) return word;
      if (word === word.toUpperCase() && word.length <= 4) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function parseCustomerName(content: string): string {
  const stopAhead =
    String.raw`\s+(?:for\s+\d+|with\s+\d+|selling|due|address|email|items?|line\s+items?|notes?|payment)\b|[.,;]|$`;

  const patterns = [
    new RegExp(
      String.raw`invoice\s+(?:for|to)\s+(?:customer\s+)?(.+?)(?=${stopAhead})`,
      "i",
    ),
    new RegExp(
      String.raw`(?:customer(?:\s+name)?|client(?:\s+name)?|bill\s+to)\s*(?:is|:)?\s+(.+?)(?=${stopAhead})`,
      "i",
    ),
    new RegExp(
      String.raw`(?:called|named)\s+(.+?)(?=${stopAhead})`,
      "i",
    ),
  ];

  for (const pattern of patterns) {
    const match = content.match(pattern);
    const raw = match?.[1]?.trim() ?? "";
    if (!raw) continue;

    // Skill / generic prompts: "for a customer" is not a real name.
    const normalized = raw.toLowerCase().replace(/\s+/g, " ");
    if (
      normalized === "a customer" ||
      normalized === "the customer" ||
      normalized === "customer" ||
      normalized === "a client" ||
      normalized === "the client" ||
      normalized.startsWith("a customer.") ||
      normalized.startsWith("a customer ask")
    ) {
      continue;
    }

    // Drop trailing filler from skill copy.
    const cleaned = raw
      .replace(/\s*\.?\s*Ask for all the information.*$/i, "")
      .replace(/\s+ask for.*$/i, "")
      .trim()
      .replace(/[.,;:]+$/, "")
      .trim();

    if (cleaned && cleaned.toLowerCase() !== "a customer") {
      return capitaliseWords(cleaned);
    }
  }

  return "";
}

function parseEmail(content: string): string {
  const labeled = content.match(
    /(?:e-?mail(?:\s+address)?|email)\s*(?:is|:)?\s*([^\s,]+@[^\s,]+)/i,
  );
  if (labeled) return labeled[1];

  const bare = content.match(/\b([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})\b/i);
  return bare?.[1] ?? "";
}

function parseBillingAddress(content: string): Pick<
  NewInvoiceDraft,
  "billingAddressLine1" | "billingCity" | "billingPostcode" | "billingCountry"
> {
  const addressMatch = content.match(
    /(?:(?:delivery|billing|shipping)\s+)?address\s*(?:is|:)\s*(.+?)(?:\.?\s*(?:Due|Email|Items?|Line\s+items?|Notes?|Payment|Quantity|Customer)\b|$)/i,
  );
  const raw = (addressMatch?.[1] ?? "").trim().replace(/[.;]+$/, "");
  if (!raw) {
    return {
      billingAddressLine1: "",
      billingCity: "",
      billingPostcode: "",
      billingCountry: "GB",
    };
  }

  const parts = raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  let billingCountry = "GB";
  const lastPart = parts[parts.length - 1]?.toLowerCase() ?? "";
  if (COUNTRY_ALIASES[lastPart]) {
    billingCountry = COUNTRY_ALIASES[lastPart];
    parts.pop();
  }

  let billingPostcode = "";
  const postcodeCandidate = parts[parts.length - 1] ?? "";
  if (/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(postcodeCandidate)) {
    billingPostcode = postcodeCandidate.toUpperCase();
    parts.pop();
  }

  return {
    billingAddressLine1: parts[0] ?? "",
    billingCity: parts[1] ?? "",
    billingPostcode,
    billingCountry,
  };
}

function parseDueDate(content: string): string {
  const labeled = content.match(
    /due(?:\s+date)?\s*(?:is|:|on)?\s*(\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]{3,9}\s+\d{2,4}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|[A-Za-z]{3,9}\s+\d{1,2}(?:,?\s+\d{2,4})?)/i,
  );
  if (labeled?.[1]) {
    return labeled[1].trim();
  }

  const relative = content.match(
    /due\s+(?:in\s+)?(\d+\s+days?|next\s+(?:week|month)|end\s+of\s+(?:the\s+)?month)/i,
  );
  return relative?.[1]?.trim() ?? "";
}

function parseNotes(content: string): string {
  const match = content.match(
    /(?:notes?|payment\s+terms?|terms?)\s*(?:are|is|:)\s*(.+?)(?:\.?\s*(?:Due|Email|Address|Items?|Customer)\b|$)/i,
  );
  return match?.[1]?.trim().replace(/[.;]+$/, "") ?? "";
}

function parseLineItems(content: string): NewInvoiceLineItem[] {
  // "for 24 croissants and 12 sourdough loaves" / "with 3 consultations at £95"
  const itemPattern =
    /(\d+)\s+([A-Za-z][A-Za-z\s/-]*?)(?:\s+at\s+£?\s*([\d,.]+))?(?=(?:\s+and\s+|\s*,\s*)\d+\s+|$|[.;]|\s+due\b|\s+address\b|\s+email\b|\s+notes?\b)/gi;

  const items: Array<{ description: string; quantity: number; unitPrice: string }> = [];
  let match: RegExpExecArray | null;

  // Prefer the segment after "for <qty>" / "with <qty>" / "items:" to avoid matching dates.
  const itemSourceMatch = content.match(
    /(?:items?|line\s+items?|selling|including)\s*(?::|are|is)?\s*(.+)$/i,
  );
  const forItemsMatch = content.match(
    /\b(?:for|with)\s+(\d+\s+.+?)(?=\s+due\b|\s+address\b|\s+email\b|\s+notes?\b|\s+payment\b|$)/i,
  );
  const itemSource =
    itemSourceMatch?.[1] ?? forItemsMatch?.[1] ?? content;

  while ((match = itemPattern.exec(itemSource))) {
    const quantity = Number(match[1]);
    if (!Number.isFinite(quantity) || quantity <= 0) continue;

    let description = (match[2] ?? "").trim().replace(/[.,]$/, "");
    // Drop trailing connector words
    description = description.replace(/\s+(and|with|at)$/i, "").trim();
    if (!description || description.length < 2) continue;

    // Skip number fragments that look like dates (e.g. "29 Sep")
    if (/^(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)/i.test(description)) {
      continue;
    }

    const explicitPrice = match[3]?.replace(/,/g, "") ?? "";
    const knownPrice =
      KNOWN_UNIT_PRICES.find(({ match: product }) =>
        description.toLowerCase().includes(product),
      )?.unitPrice ?? "";

    items.push({
      description: capitaliseWords(description),
      quantity,
      unitPrice: explicitPrice || knownPrice,
    });
  }

  if (items.length === 0) {
    // Single item without leading quantity: "selling catering for £250"
    const single = content.match(
      /(?:selling|item(?:\s+description)?)\s*(?:is|:)?\s*(.+?)(?:\s+at\s+£?\s*([\d,.]+))?(?=[.;]|\s+due\b|\s+address\b|$)/i,
    );
    if (single?.[1]) {
      const description = single[1].trim().replace(/[.,]$/, "");
      if (description && description.toLowerCase() !== "a customer") {
        return [
          {
            description: capitaliseWords(description),
            quantity: "1",
            unitPrice: single[2]?.replace(/,/g, "") ?? "",
          },
        ];
      }
    }

    return [emptyNewInvoiceLineItem()];
  }

  return items.map((item) => ({
    description: item.description,
    quantity: String(item.quantity),
    unitPrice: item.unitPrice,
  }));
}

/**
 * PROTOTYPE: detect a create-sales-invoice ask and extract any provided fields.
 * Leaves the exact featured Canny Cakes demo prompt for its canvas workflow.
 *
 * Examples:
 * - "Create an invoice for Greenfield Café for 24 croissants due 25 Apr 2026"
 * - "Create an invoice for Canny Cakes selling 12 cakes"
 * - "/create-invoice Invoice for Kyle Mayne, address is 12 High Street, York, YO1 7HH, due next week"
 */
export function parseCreateInvoicePrompt(content: string): NewInvoiceDraft | null {
  const trimmed = content.trim();
  const normalized = stripCreateInvoicePrefix(trimmed).toLowerCase().replace(/\s+/g, " ");

  // Exact welcome-chip demo only — any other Canny Cakes create goes to the form.
  if (normalized === "create an invoice to canny cakes") {
    return null;
  }

  const isCreateInvoice =
    /\/create-invoice\b/i.test(trimmed) ||
    (/create\b/i.test(normalized) &&
      /\binvoice\b/i.test(normalized) &&
      !/\bcustomers?\b/i.test(normalized));

  // “Create a sales invoice for a customer” still counts — customer here is the
  // invoice subject, not the create-customer flow.
  const isSalesInvoiceForCustomer =
    /create\b/i.test(normalized) &&
    /\binvoice\b/i.test(normalized) &&
    /\bcustomer\b/i.test(normalized);

  if (!isCreateInvoice && !isSalesInvoiceForCustomer) {
    return null;
  }

  // Prefer create-customer prompts when both words appear without “invoice”.
  if (/\bcreate\s+a?\s*customers?\b/i.test(trimmed) && !/\binvoice\b/i.test(normalized)) {
    return null;
  }

  const working = stripCreateInvoicePrefix(trimmed);
  const customerName = parseCustomerName(working);
  const customerEmail = parseEmail(working);
  const address = parseBillingAddress(working);
  const dueDate = parseDueDate(working);
  const notes = parseNotes(working);
  const lineItems = parseLineItems(working);

  return {
    ...emptyNewInvoiceDraft(),
    customerName,
    customerEmail,
    ...address,
    dueDate,
    notes,
    lineItems,
  };
}

export type DuplicateLastInvoiceRequest = {
  customerName: string;
  draft: NewInvoiceDraft;
  /** Null when no customer was named, or they have no earlier invoice in the mock data. */
  sourceInvoice: PreviousInvoice | null;
};

/**
 * PROTOTYPE: detect "duplicate my last invoice for <customer>" style asks.
 *
 * Examples:
 * - "Duplicate my last invoice for Greenfield Café"
 * - "Copy the last invoice I sent to Greenfield Cafe"
 * - "Create an invoice for Greenfield Café, same as last time"
 */
export function parseDuplicateLastInvoicePrompt(
  content: string,
): DuplicateLastInvoiceRequest | null {
  const working = stripCreateInvoicePrefix(content.trim());
  const normalized = working.toLowerCase().replace(/\s+/g, " ");

  const asksToDuplicate =
    /\b(duplicate|copy|repeat|reuse|re-use|clone)\b/.test(normalized) &&
    /\binvoice\b/.test(normalized) &&
    /\b(last|previous|latest|most recent)\b/.test(normalized);
  const asksSameAsLastTime =
    /\binvoice\b/.test(normalized) &&
    /\b(same as|like) (last time|the last one|before|last week)\b/.test(normalized);

  if (!asksToDuplicate && !asksSameAsLastTime) {
    return null;
  }

  const customerMatch = working.match(
    /\b(?:for|to)\s+(?!me\b|the\s+same\b)(.+?)(?=\s*(?:,|\.|;|\bsame as\b|\blike\b|\band\b|$))/i,
  );
  const customerName = capitaliseWords(customerMatch?.[1]?.trim() ?? "");
  const sourceInvoice = customerName ? findLastInvoiceForCustomer(customerName) : null;

  if (!sourceInvoice) {
    return {
      customerName,
      sourceInvoice: null,
      draft: { ...emptyNewInvoiceDraft(), customerName },
    };
  }

  return {
    customerName: sourceInvoice.customerName,
    sourceInvoice,
    draft: buildDraftFromPreviousInvoice(sourceInvoice),
  };
}

/** Copy goods, customer and notes from an earlier invoice; dates are re-based on today. */
export function buildDraftFromPreviousInvoice(invoice: PreviousInvoice): NewInvoiceDraft {
  return {
    customerName: invoice.customerName,
    customerEmail: invoice.customerEmail,
    billingAddressLine1: invoice.billingAddressLine1,
    billingCity: invoice.billingCity,
    billingPostcode: invoice.billingPostcode,
    billingCountry: invoice.billingCountry,
    lineItems: invoice.lineItems.map((item) => ({
      description: item.description,
      quantity: String(item.quantity),
      unitPrice: item.unitPrice.toFixed(2),
    })),
    dueDate: formatDDMMMYYYY(mockAddDays(mockNow(), invoice.paymentTermsDays)),
    notes: invoice.notes,
    duplicatedFromInvoiceNumber: invoice.invoiceNumber,
  };
}

/** Copilot reply after opening New invoice from a duplicate-last-invoice ask. */
export function buildDuplicateInvoiceAssistantContent(request: DuplicateLastInvoiceRequest): string {
  const { sourceInvoice, draft, customerName } = request;

  if (!sourceInvoice && !customerName) {
    return [
      "I've opened a blank invoice.",
      "",
      "Which customer is it for? Tell me and I'll copy the goods from their last invoice.",
    ].join("\n");
  }

  if (!sourceInvoice) {
    return [
      `I couldn't find an earlier invoice for ${customerName}, so I've opened a new one with just the customer name.`,
      "",
      "Tell me what you're selling, or add the line items on the form.",
    ].join("\n");
  }

  const itemCount = draft.lineItems.length;
  const subtotal = formatInvoiceGbp(getNewInvoiceSubtotal(draft));

  return [
    `I've copied ${sourceInvoice.invoiceNumber} from ${sourceInvoice.issueDate} into a new invoice for ${sourceInvoice.customerName}: ${itemCount} line items, ${subtotal} in total.`,
    "",
    `The due date is now ${draft.dueDate}, on the same ${sourceInvoice.paymentTermsDays}-day terms. Check the quantities before you save.`,
  ].join("\n");
}

type MissingInvoiceField = {
  label: string;
  filled: boolean;
};

function missingInvoiceFields(draft: NewInvoiceDraft): MissingInvoiceField[] {
  const hasAddress = Boolean(
    draft.billingAddressLine1.trim() || draft.billingCity.trim() || draft.billingPostcode.trim(),
  );
  const hasItems = getFilledLineItems(draft).some((item) => item.description.trim());

  return [
    { label: "Customer name", filled: Boolean(draft.customerName.trim()) },
    {
      label: "Customer address (billing, and delivery if it differs)",
      filled: hasAddress,
    },
    {
      label: "Line items — what you're selling, with quantities and prices",
      filled: hasItems,
    },
    {
      label: "Invoice date and due date",
      filled: Boolean(draft.dueDate.trim()),
    },
    {
      label: "Any notes or payment terms",
      filled: Boolean(draft.notes.trim()),
    },
  ];
}

/**
 * Copilot reply when opening New invoice — confirms what was prefilled and
 * lists what is still needed.
 */
export function buildCreateInvoiceAssistantContent(draft: NewInvoiceDraft): string {
  const fields = missingInvoiceFields(draft);
  const filled = fields.filter((field) => field.filled);
  const missing = fields.filter((field) => !field.filled);
  const customerNameMissing = !draft.customerName.trim();

  if (filled.length === 0) {
    return [
      "I've opened a blank invoice.",
      "",
      "Customer name is required. Add an address, what you're selling, and a due date when you can — on the form, or tell me here.",
    ].join("\n");
  }

  const summaryParts: string[] = [];
  if (draft.customerName.trim()) {
    summaryParts.push(draft.customerName.trim());
  }
  const describedItems = getFilledLineItems(draft).filter((item) => item.description.trim());
  if (describedItems.length > 0) {
    summaryParts.push(
      describedItems
        .map((item) =>
          item.quantity.trim() && item.quantity.trim() !== "1"
            ? `${item.quantity.trim()} × ${item.description.trim()}`
            : item.description.trim(),
        )
        .join(" and "),
    );
  }
  if (draft.dueDate.trim()) {
    summaryParts.push(`due ${draft.dueDate.trim()}`);
  }

  const summary =
    summaryParts.length > 0
      ? `I've started an invoice for ${summaryParts.join(", ")}.`
      : "I've started an invoice with what you gave me.";

  if (missing.length === 0) {
    return `${summary} Have a look and save when you're ready.`;
  }

  if (customerNameMissing) {
    return [
      summary,
      "",
      "Customer name is required. Tell me that next, or fill it in on the form.",
    ].join("\n");
  }

  const missingLabels = missing.map((field) => {
    if (field.label.startsWith("Customer address")) return "address";
    if (field.label.startsWith("Line items")) return "line items";
    if (field.label.startsWith("Invoice date")) return "dates";
    if (field.label.startsWith("Any notes")) return "notes";
    return field.label.toLowerCase();
  });

  return [
    summary,
    "",
    `Still need ${missingLabels.join(", ")}. Add them on the form, or tell me here.`,
  ].join("\n");
}
