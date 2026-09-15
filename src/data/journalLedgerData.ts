// MOCK DATA — journal references and narratives for Accountant mode.

import { BANK_CONTACT_OPTIONS, type BankAccountTransaction } from "./bankAccountsData";

/** Journal references, in the sequence an accountant would post them. */
const JOURNAL_REFERENCE_PREFIX = "JNL";

/** "JNL-0142" — stable per transaction so the reference does not shuffle. */
export function getJournalReference(transaction: BankAccountTransaction): string {
  const seed = [...transaction.id].reduce(
    (total, char, index) => total + char.charCodeAt(0) * (index + 1),
    0,
  );
  return `${JOURNAL_REFERENCE_PREFIX}-${String((seed % 9000) + 1000)}`;
}

/** Who posted the journal — the practice team in this prototype. */
const JOURNAL_USERS = ["Amara Osei", "Kyle Mayne", "Priya Shah", "Tom Beckett"];

export function getJournalUser(transaction: BankAccountTransaction): string {
  const seed = [...transaction.id].reduce((total, char) => total + char.charCodeAt(0), 0);
  return JOURNAL_USERS[seed % JOURNAL_USERS.length];
}

/**
 * What the journal is for, in the accountant's words rather than the bank's.
 * PROTOTYPE: written from the transaction so every row reads plausibly.
 */
const JOURNAL_PURPOSES = [
  (category: string) => `Accrue ${category.toLowerCase()} for the period`,
  (category: string) => `Reclassify ${category.toLowerCase()} posted in error`,
  (category: string) => `Release prepayment for ${category.toLowerCase()}`,
  (category: string) => `Spread ${category.toLowerCase()} across the quarter`,
  (category: string) => `Correct ${category.toLowerCase()} coding from the bank feed`,
];

export function getJournalPurpose(
  transaction: BankAccountTransaction,
  category: string,
): string {
  // A blank category would leave a hole in the sentence — fall back to the
  // merchant's own type, which is always there.
  const subject = category.trim() || transaction.merchantType;
  // Stable per transaction, so the narrative does not shuffle between renders.
  const index = [...transaction.id].reduce((total, char) => total + char.charCodeAt(0), 0);
  return JOURNAL_PURPOSES[index % JOURNAL_PURPOSES.length](subject);
}

/** Journal lines show the value only — the ledgers say which way it went. */
export function formatJournalAmount(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Math.abs(amount));
}

/**
 * MOCK DATA — the invoice a transaction is (or would be) matched to. Matched
 * rows carry their real reference; the rest get a stable stand-in so the
 * matching grid reads like a list of invoices.
 */
export function getMatchInvoiceNumber(transaction: BankAccountTransaction): string {
  if (transaction.matchedInvoiceReference) return transaction.matchedInvoiceReference;

  const seed = [...transaction.id].reduce((total, char) => total + char.charCodeAt(0), 0);
  const prefix = transaction.amount > 0 ? "SI" : "PI";
  return `${prefix}-${String((seed % 900) + 100)}`;
}

/**
 * MOCK DATA — the business the invoice is with. The bank line's merchant is a
 * card acquirer or a marketplace, which reads wrong on an invoice, so the
 * matching grid names a trade supplier instead.
 *
 * These are the contacts the rest of the prototype already trades with, kept to
 * the ones that invoice a business: a supermarket or a takeaway app does not.
 * The type ties them to that list, so a name that is not in the demo data will
 * not compile.
 */
const INVOICE_SUPPLIERS: readonly (typeof BANK_CONTACT_OPTIONS)[number][] = [
  "Booker Wholesale",
  "Brakes",
  "Packaging Hub Ltd",
  "Nisbets",
  "Bakery Bits",
  "Harvest Kitchen",
  "Canny Cakes Ltd",
  "Amazon Business",
  "Sage Business Cloud",
  "BT Business",
  "EE Business",
  "Screwfix",
  "Toolstation",
  "Viking",
  "Hiscox",
  "Royal Mail",
];

/** Card acquirers and marketplaces — map to a trade supplier instead of the feed label. */
const PAYMENT_PLATFORMS = new Set<string>([
  "Deliveroo",
  "Just Eat",
  "Uber Eats",
  "SumUp",
  "Stripe",
  "Square",
  "GoCardless",
  "PayPal",
]);

function hashFallbackInvoiceSupplier(transaction: BankAccountTransaction): string {
  const seed = [...transaction.id].reduce(
    (total, char, index) => total + char.charCodeAt(0) * (index + 2),
    0,
  );
  return INVOICE_SUPPLIERS[seed % INVOICE_SUPPLIERS.length];
}

/**
 * The supplier an invoice is with. Everywhere that names the business behind a
 * matched invoice — the grid's Supplier column and the matching screen's own
 * heading — reads it from here, so the two always agree.
 */
export function getMatchInvoiceCustomer(transaction: BankAccountTransaction): string {
  const contact = transaction.contact?.trim();
  if (contact) return contact;

  const merchant = transaction.merchantName?.trim() ?? "";
  if (merchant && !PAYMENT_PLATFORMS.has(merchant)) {
    return merchant;
  }

  return hashFallbackInvoiceSupplier(transaction);
}
