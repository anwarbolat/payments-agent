// MOCK DATA — replace with real API responses

import { MONTH_NAMES_SHORT } from "../utils/mockDates";

export type PeriodReviewStatus = "Complete" | "Draft";
export type PeriodReviewTransactionType = "Money in" | "Money out" | "Journal";
export type PeriodReviewState = "requires-review" | "reviewed";
export type PeriodReviewSortColumn =
  | "date"
  | "description"
  | "amount"
  | "category"
  | "type"
  | "source"
  | "transaction"
  | "status"
  | "adjustments";
export type PeriodReviewSortDirection = "asc" | "desc";
export type PeriodReviewPeriodId =
  | "calendar-2026-q1"
  | "calendar-2026-q2"
  | "tax-2026-ytd"
  | "2026-q1"
  | "tax-2026-q2";

export const PERIOD_REVIEW_PERIODS: Record<
  PeriodReviewPeriodId,
  { startDate: string; endDate: string }
> = {
  "calendar-2026-q1": { startDate: "2026-04-01", endDate: "2026-06-30" },
  "calendar-2026-q2": { startDate: "2026-07-01", endDate: "2026-09-30" },
  "tax-2026-ytd": { startDate: "2026-04-06", endDate: "2026-09-30" },
  "2026-q1": { startDate: "2026-04-06", endDate: "2026-07-05" },
  "tax-2026-q2": { startDate: "2026-07-01", endDate: "2026-09-30" },
};

export type PeriodReviewReceipt = {
  fileName: string;
  fileType: "PNG";
  imageSrc: string;
  note: string;
};

export type PeriodReviewSplitItem = {
  id: string;
  description: string;
  amount: number;
  category: string;
};

export type PeriodReviewTransaction = {
  id: string;
  date: string;
  dateValue: string;
  description: string;
  amount: number;
  category: string;
  transactionType: PeriodReviewTransactionType;
  transaction: PeriodReviewStatus;
  reviewState: PeriodReviewState;
  flagged: boolean;
  adjustments: string;
  sourceBank: string;
  receipt?: PeriodReviewReceipt;
  splitItems?: readonly PeriodReviewSplitItem[];
};

const PERIOD_REVIEW_BANK_SOURCES = [
  "Barclays",
  "Revolut",
  "American Express",
] as const;

const MONEY_IN = [
  ["Alder & Finch Studio — website project payment", "Sales — services", 2_450],
  ["Northstar Architecture — brand identity deposit", "Sales — services", 1_800],
  ["Lumen Coffee Roasters — packaging design payment", "Sales — services", 1_275],
  ["Moss & Co Interiors — campaign artwork milestone", "Sales — services", 2_100],
  ["Harbour House Hotels — signage design retainer", "Sales — services", 3_200],
  ["Studio Twenty Seven — creative direction invoice", "Sales — services", 1_450],
  ["Oak & Field Furniture — catalogue design payment", "Sales — services", 2_750],
  ["HMRC — VAT repayment", "VAT control", 864.2],
  ["Bramble & Stone — product photography payment", "Sales — services", 980],
  ["Willow Kitchens — showroom brochure project", "Sales — services", 1_625],
  ["Field Notes Publishing — illustration commission", "Sales — services", 725],
  ["Riverside Pilates — social campaign payment", "Sales — services", 1_180],
  ["Common Ground Bakery — rebrand final payment", "Sales — services", 2_950],
  ["Kinship Skincare — art direction retainer", "Sales — services", 1_900],
  ["Foundry Workspace — wayfinding design payment", "Sales — services", 2_325],
  ["Juniper Events — launch collateral payment", "Sales — services", 1_360],
] as const;

const MONEY_OUT = [
  ["Adobe Creative Cloud monthly subscription", "Software subscriptions", 56.98],
  ["Figma Professional team plan", "Software subscriptions", 71.4],
  ["Google Workspace Business Standard", "Software subscriptions", 24],
  ["Trainline — Manchester client workshop", "Travel", 177],
  ["BrightPrint Co — exhibition panels", "Printing and stationery", 336],
  ["The Daily Bean — client breakfast meeting", "Subsistence", 28.8],
  ["Royal Mail — presentation sample delivery", "Postage and carriage", 18.65],
  ["WeWork Waterloo — studio day passes", "Premises costs", 389.4],
  ["Amazon Business — colour calibration supplies", "Equipment", 124.8],
  ["Dropbox Advanced team storage", "Software subscriptions", 49.5],
  ["Octopus Energy — studio electricity", "Utilities", 148.2],
  ["Hiscox — professional indemnity insurance", "Insurance", 66.1],
  ["Viking Direct — paper and presentation boards", "Office supplies", 83.45],
  ["EE — business mobile plan", "Telephone and internet", 42],
  ["Screwfix — studio shelving fittings", "Repairs and maintenance", 94.72],
  ["Squarespace — portfolio website plan", "Software subscriptions", 21.6],
  ["Fontspring — commercial typeface licence", "Design resources", 112],
  ["Getty Images — campaign image licence", "Design resources", 85],
  ["London Graphic Centre — sketchbooks and pens", "Office supplies", 47.35],
  ["Ryman — archive folders and labels", "Office supplies", 31.2],
  ["Uber — travel to client presentation", "Travel", 26.4],
  ["National Rail — Birmingham design workshop", "Travel", 132.5],
  ["Premier Inn — overnight client visit", "Travel", 189],
  ["Pret A Manger — working lunch with client", "Subsistence", 34.6],
  ["Workshop Coffee — project planning meeting", "Subsistence", 19.75],
  ["Moo — premium business cards", "Printing and stationery", 78.3],
  ["Mixam — client presentation booklets", "Printing and stationery", 146.25],
  ["DPD — courier for product mock-ups", "Postage and carriage", 22.8],
  ["Notion — project workspace subscription", "Software subscriptions", 16],
  ["Xero — accounting software subscription", "Software subscriptions", 33],
  ["Apple — replacement keyboard", "Equipment", 99],
  ["Wex Photo Video — studio lighting stand", "Equipment", 174.95],
  ["British Gas — studio heating", "Utilities", 96.7],
  ["Thames Water — studio water charges", "Utilities", 38.25],
  ["AXA — equipment insurance", "Insurance", 54.8],
  ["Federation of Small Businesses — membership", "Professional fees", 18.5],
] as const;

const JOURNALS = [
  ["Journal — accrue BrightPrint exhibition panels", "Accrued expenses"],
  ["Journal — depreciation of Apple MacBook Pro", "Depreciation"],
  ["Journal — prepay annual design software licence", "Prepayments"],
  ["Journal — correct studio equipment classification", "Equipment"],
] as const;

const RECEIPTS: readonly PeriodReviewReceipt[] = [
  {
    fileName: "daily-bean-receipt.png",
    fileType: "PNG",
    imageSrc: "/receipts/cafe-receipt.png",
    note: "Client breakfast meeting receipt",
  },
  {
    fileName: "brightprint-invoice.png",
    fileType: "PNG",
    imageSrc: "/receipts/supplier-invoice.png",
    note: "Printed supplier invoice for exhibition materials",
  },
  {
    fileName: "manchester-rail-receipt.png",
    fileType: "PNG",
    imageSrc: "/receipts/rail-receipt.png",
    note: "Return rail ticket and payment receipt for a client workshop",
  },
] as const;

const PARTIAL_ALLOWABILITY: Readonly<Record<number, string>> = {
  17: "£18.40 Allowable",
  93: "£42.00 Allowable",
};

const SPLIT_TRANSACTION_INDEX = 90;

/** DD MMM YYYY — playground standard (e.g. 30 Sep 2026) */
function formatPeriodReviewDisplayDate(date: Date) {
  const day = date.getUTCDate().toString().padStart(2, "0");
  return `${day} ${MONTH_NAMES_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function dateForIndex(index: number) {
  const date = new Date(Date.UTC(2026, 8, 30));
  date.setUTCDate(date.getUTCDate() - index);
  return {
    date: formatPeriodReviewDisplayDate(date),
    dateValue: date.toISOString().slice(0, 10),
  };
}

function buildTransaction(index: number): PeriodReviewTransaction {
  const isJournal = index > 0 && index % 40 === 0;
  const isMoneyIn = !isJournal && index % 4 === 0;
  const { date, dateValue } = dateForIndex(index);
  const initialTransaction = isJournal
    ? (index / 40) % 2 === 1 ? "Draft" : "Complete"
    : index % 7 === 0 ? "Draft" : "Complete";
  const reviewState = index % 5 === 0 || index % 13 === 0 ? "requires-review" : "reviewed";
  const transaction = reviewState === "reviewed" ? "Complete" : initialTransaction;
  const flagged = index % 17 === 0;
  const sourceBank = isJournal
    ? "Manual"
    : PERIOD_REVIEW_BANK_SOURCES[index % PERIOD_REVIEW_BANK_SOURCES.length];

  if (isJournal) {
    const [description, category] = JOURNALS[(index / 40 - 1) % JOURNALS.length];
    return {
      id: `hsbc-${dateValue}-journal-${index + 1}`,
      date,
      dateValue,
      description,
      amount: -Math.round((180 + index * 11.75) * 100) / 100,
      category,
      transactionType: "Journal",
      transaction,
      reviewState,
      flagged,
      adjustments: "—",
      sourceBank,
    };
  }

  const sourceIndex = isMoneyIn
    ? Math.floor(index / 4) % MONEY_IN.length
    : Math.floor(index * 0.75) % MONEY_OUT.length;
  const source = isMoneyIn ? MONEY_IN[sourceIndex] : MONEY_OUT[sourceIndex];
  const [baseDescription, category, baseAmount] = source;
  const description = isMoneyIn && category === "Sales — services"
    ? `${baseDescription} • INV-ND-${String(1_200 + index).padStart(4, "0")}`
    : baseDescription;
  const amountBase = isMoneyIn
    ? baseAmount + (index % 5) * 25
    : baseAmount + (index % 4) * 0.4;
  const receiptTemplate = category === "Travel"
    ? RECEIPTS[2]
    : category === "Subsistence"
      ? RECEIPTS[0]
      : RECEIPTS[1];
  const receipt = !isMoneyIn && index % 5 === 1
    ? {
        ...receiptTemplate,
        fileName: `northbridge-${dateValue}-${String(index + 1).padStart(3, "0")}.png`,
        note: `Supporting document for ${baseDescription}`,
      }
    : undefined;

  if (index === SPLIT_TRANSACTION_INDEX) {
    return {
      id: `hsbc-${dateValue}-bp-garages`,
      date,
      dateValue,
      description: "BP Garages",
      amount: -100,
      category: "-",
      transactionType: "Money out",
      transaction,
      reviewState,
      flagged,
      adjustments: "Split",
      sourceBank,
      splitItems: [
        {
          id: `hsbc-${dateValue}-bp-garages-snacks`,
          description: "Snacks & shopping",
          amount: -25,
          category: "Food and subsistence",
        },
        {
          id: `hsbc-${dateValue}-bp-garages-fuel`,
          description: "Fuel",
          amount: -75,
          category: "Fuel and expenses",
        },
      ],
    };
  }

  return {
    id: `hsbc-${dateValue}-${String(index + 1).padStart(3, "0")}`,
    date,
    dateValue,
    description,
    amount: Math.round((isMoneyIn ? amountBase : -amountBase) * 100) / 100,
    category,
    transactionType: isMoneyIn ? "Money in" : "Money out",
    transaction,
    reviewState,
    flagged,
    adjustments: PARTIAL_ALLOWABILITY[index] ?? "—",
    sourceBank,
    receipt,
  };
}

export const PERIOD_REVIEW_TRANSACTIONS: readonly PeriodReviewTransaction[] = Array.from(
  { length: 183 },
  (_, index) => buildTransaction(index),
);

export const PERIOD_REVIEW_PAGE_SIZE = 100;

export function isTransactionInPeriod(
  transaction: PeriodReviewTransaction,
  periodId: PeriodReviewPeriodId,
) {
  const { startDate, endDate } = PERIOD_REVIEW_PERIODS[periodId];
  return transaction.dateValue >= startDate && transaction.dateValue <= endDate;
}

function periodReviewStatusValue(transaction: PeriodReviewTransaction) {
  return [
    transaction.reviewState === "reviewed" ? "Reviewed" : "",
    transaction.flagged ? "Flagged" : "",
  ].filter(Boolean).join(" ");
}

export function comparePeriodReviewTransactions(
  left: PeriodReviewTransaction,
  right: PeriodReviewTransaction,
  column: PeriodReviewSortColumn,
  direction: PeriodReviewSortDirection,
) {
  const directionMultiplier = direction === "asc" ? 1 : -1;

  if (column === "amount") {
    return (left.amount - right.amount) * directionMultiplier;
  }

  const values: Record<Exclude<PeriodReviewSortColumn, "amount">, [string, string]> = {
    date: [left.dateValue, right.dateValue],
    description: [left.description, right.description],
    category: [left.category, right.category],
    type: [left.transactionType, right.transactionType],
    source: [left.sourceBank, right.sourceBank],
    transaction: [left.transaction, right.transaction],
    status: [periodReviewStatusValue(left), periodReviewStatusValue(right)],
    adjustments: [left.adjustments, right.adjustments],
  };
  const [leftValue, rightValue] = values[column];
  return leftValue.localeCompare(rightValue, "en-GB", { numeric: true }) * directionMultiplier;
}

export function formatPeriodReviewDate(dateValue: string) {
  return formatPeriodReviewDisplayDate(new Date(`${dateValue}T00:00:00Z`));
}

export function formatPeriodReviewAmount(amount: number) {
  const formatted = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));

  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatPeriodReviewDisallowableAdjustment(amount: number) {
  return `${formatPeriodReviewAmount(Math.abs(amount))} Disallowable`;
}

export function withPeriodReviewState(
  transaction: PeriodReviewTransaction,
  reviewState: PeriodReviewState,
): PeriodReviewTransaction {
  return {
    ...transaction,
    reviewState,
    transaction: reviewState === "reviewed" ? "Complete" : transaction.transaction,
  };
}
