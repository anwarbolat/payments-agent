// MOCK DATA — replace with real practice client API responses.

export type AccountantClient = {
  id: string;
  name: string;
  /**
   * Which transactions table this client's books use — some are on the
   * Create / Match workflow, others on the simpler review list.
   */
  transactionsTable?: "match-invoices" | "bank-transactions";
  /** Which account-actions navigation this client's books use. */
  navigation?: "new-product" | "sole-trader";
  /** The person the practice deals with at this client. */
  contactName?: string;
  /** Period review bulk bar — contact and VAT fields stay off the prototype. */
  hidePeriodReviewBulkContactAndVat?: boolean;
  /** Transactions bulk bar — contact and VAT fields stay off the prototype. */
  hideTransactionsBulkContactAndVat?: boolean;
  /** Their photo, served from /public/avatars. Initials stand in without one. */
  avatarSrc?: string;
};

export const ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY =
  "Star a client below to keep them here.";

export const ACCOUNTANT_CLIENTS_BACK_LABEL = "All clients";

export const ACCOUNTANT_CLIENTS_ADD_LABEL = "Add client";

/** Client the Sage for Accountants prototype persona opens with. */
export const DEFAULT_ACCOUNTANT_CLIENT_ID = "rose-rye-bakery";

/** Practice clients shown in Global Navigation V2 → Clients (Accountant preview). */
export const ACCOUNTANT_CLIENTS: AccountantClient[] = [
  {
    id: "rose-rye-bakery",
    name: "Rose & Rye Bakery Ltd",
    contactName: "Rose Hudson",
    avatarSrc: "/avatars/rose-hudson.jpg",
  },
  {
    id: "northbridge-design",
    name: "Northbridge Design",
    transactionsTable: "bank-transactions",
    navigation: "sole-trader",
    contactName: "Nathan Liu",
    avatarSrc: "/avatars/nathan-liu.jpg",
    hideTransactionsBulkContactAndVat: true,
  },
  { id: "calder-shaw", name: "Calder & Shaw Consulting LLP" },
  { id: "greenleaf-landscapes", name: "Greenleaf Landscapes Ltd" },
  { id: "meridian-property", name: "Meridian Property Services Ltd" },
  { id: "harbor-view", name: "Harbor View Hospitality Ltd" },
  { id: "finchley-motors", name: "Finchley Motor Services Ltd" },
  { id: "brightwave-digital", name: "Brightwave Digital Ltd" },
];

/**
 * A client's monogram, for the avatar. Taken from the person the practice deals
 * with where there is one, so it matches their photo.
 */
export function getAccountantClientInitials(clientId: string | null | undefined): string {
  const client = clientId ? findAccountantClient(clientId) : undefined;
  if (!client) return "";

  return (client.contactName ?? client.name)
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/** Who the practice deals with at this client, falling back to the business. */
export function getAccountantClientContactName(clientId: string | null | undefined): string {
  const client = clientId ? findAccountantClient(clientId) : undefined;
  return client?.contactName ?? client?.name ?? "Client";
}

/** Their photo, where the prototype has one. */
export function getAccountantClientAvatarSrc(
  clientId: string | null | undefined,
): string | undefined {
  return (clientId ? findAccountantClient(clientId) : undefined)?.avatarSrc;
}

export function isAccountantClientId(value: unknown): value is string {
  return typeof value === "string" && ACCOUNTANT_CLIENTS.some((client) => client.id === value);
}

export function findAccountantClient(clientId: string): AccountantClient | undefined {
  return ACCOUNTANT_CLIENTS.find((client) => client.id === clientId);
}

export type AccountantClientBulkBarContext = "period-review" | "transactions";

/** Whether contact and VAT stay off this client's bulk actions bar. */
export function getAccountantClientHideBulkContactAndVat(
  clientId: string | null | undefined,
  context: AccountantClientBulkBarContext,
): boolean {
  const client = clientId ? findAccountantClient(clientId) : undefined;
  if (!client) return false;

  return context === "period-review"
    ? client.hidePeriodReviewBulkContactAndVat ?? false
    : client.hideTransactionsBulkContactAndVat ?? false;
}

/** The table a client's Banking view opens — Match invoices unless stated. */
export function getAccountantClientTransactionsTable(
  clientId: string | null | undefined,
): "match-invoices" | "bank-transactions" {
  const client = ACCOUNTANT_CLIENTS.find((entry) => entry.id === clientId);
  return client?.transactionsTable ?? "match-invoices";
}

/** The account-actions navigation a client's books use. */
export function getAccountantClientNavigation(
  clientId: string | null | undefined,
): "new-product" | "sole-trader" {
  const client = ACCOUNTANT_CLIENTS.find((entry) => entry.id === clientId);
  return client?.navigation ?? "new-product";
}
