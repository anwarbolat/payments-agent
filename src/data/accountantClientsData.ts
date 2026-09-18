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
  "Star a client in a folder to keep them here.";

export const ACCOUNTANT_CLIENTS_BACK_LABEL = "All clients";

export const ACCOUNTANT_CLIENT_FOLDERS_HEADING = "Folders";

export const ACCOUNTANT_CLIENTS_ADD_LABEL = "Add folder";

export const ACCOUNTANT_CLIENT_FOLDER_EMPTY_COPY = "No clients in this folder yet.";

export const ACCOUNTANT_CLIENT_FOLDER_NAME_LABEL = "Folder name";

export const ACCOUNTANT_CLIENT_FOLDER_RENAME_LABEL = "Rename";

export const ACCOUNTANT_CLIENT_FOLDER_DELETE_LABEL = "Delete";

/** Shown in the All clients Folder column when a client is not in any folder. */
export const ACCOUNTANT_CLIENT_ADD_TO_FOLDER_LABEL = "Add to folder...";

/** Client the Sage for Accountants prototype persona opens with. */
export const DEFAULT_ACCOUNTANT_CLIENT_ID = "rose-rye-bakery";

/** Practice clients shown in Global Navigation V2 → Clients (Accountant preview). */
export const ACCOUNTANT_CLIENTS: AccountantClient[] = [
  {
    id: "northbridge-design",
    name: "Northbridge Design",
    transactionsTable: "bank-transactions",
    navigation: "sole-trader",
    contactName: "Nathan Liu",
    avatarSrc: "/avatars/nathan-liu.jpg",
    hideTransactionsBulkContactAndVat: true,
  },
  {
    id: "rose-rye-bakery",
    name: "Rose & Rye Bakery Ltd",
    contactName: "Rose Hudson",
    avatarSrc: "/avatars/rose-hudson.jpg",
  },
  { id: "calder-shaw", name: "Calder & Shaw Consulting LLP" },
  { id: "greenleaf-landscapes", name: "Greenleaf Landscapes Ltd" },
  { id: "meridian-property", name: "Meridian Property Services Ltd" },
  { id: "harbor-view", name: "Harbor View Hospitality Ltd" },
  { id: "finchley-motors", name: "Finchley Motor Services Ltd" },
  {
    id: "brightwave-digital",
    name: "Brightwave Digital Ltd",
    navigation: "sole-trader",
    transactionsTable: "bank-transactions",
  },
];

/** Practice list prospects — same Accounting / Sole trader typing as clients. */
export const ACCOUNTANT_PROSPECT_NAVIGATION: Record<string, "new-product" | "sole-trader"> = {
  "oakwell-advisory-ltd": "new-product",
  "harrow-lane-dental-practice": "new-product",
  "quay-street-studios-ltd": "sole-trader",
  "pinnacle-roofing-co": "new-product",
};

export const ACCOUNTANT_CLIENT_TYPE_LABELS = {
  "new-product": "Accounting",
  "sole-trader": "Sole Trader",
} as const;

export type AccountantClientFolder = {
  id: string;
  name: string;
  clientIds: readonly string[];
};

/**
 * Seed folders in the Clients panel.
 * PROTOTYPE: membership is mocked. Creating, renaming, and deleting folders
 * are wired in the panel. Moving clients between folders is not.
 */
export const ACCOUNTANT_CLIENT_FOLDERS: AccountantClientFolder[] = [
  {
    id: "vat-clients",
    name: "VAT Clients",
    clientIds: ["rose-rye-bakery", "harbor-view", "finchley-motors"],
  },
  {
    id: "personal-tax",
    name: "Personal Tax",
    clientIds: ["northbridge-design", "calder-shaw", "brightwave-digital"],
  },
  {
    id: "no-client-portal",
    name: "No Client Portal",
    clientIds: ["meridian-property"],
  },
];

export function getAccountantClientsInFolder(
  folder: AccountantClientFolder,
): AccountantClient[] {
  return folder.clientIds
    .map((clientId) => findAccountantClient(clientId))
    .filter((client): client is AccountantClient => Boolean(client));
}

/** First seed folder that contains this client, if any. */
export function findAccountantClientFolder(
  clientId: string,
  folders: readonly AccountantClientFolder[] = ACCOUNTANT_CLIENT_FOLDERS,
): AccountantClientFolder | undefined {
  return folders.find((folder) => folder.clientIds.includes(clientId));
}

/** Clients not placed in any seed folder. Hidden in the Clients panel. */
export function getUngroupedAccountantClients(
  folders: readonly AccountantClientFolder[] = ACCOUNTANT_CLIENT_FOLDERS,
): AccountantClient[] {
  const assignedClientIds = new Set(folders.flatMap((folder) => folder.clientIds));

  return ACCOUNTANT_CLIENTS.filter((client) => !assignedClientIds.has(client.id));
}

export function createNamedAccountantClientFolder(
  id: string,
  name: string,
): AccountantClientFolder | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return null;
  }

  return {
    id,
    name: trimmed,
    clientIds: [],
  };
}

export function renameAccountantClientFolder(
  folders: readonly AccountantClientFolder[],
  folderId: string,
  name: string,
): AccountantClientFolder[] | null {
  const trimmed = name.trim();
  if (!trimmed || !folders.some((folder) => folder.id === folderId)) {
    return null;
  }

  return folders.map((folder) =>
    folder.id === folderId ? { ...folder, name: trimmed } : folder,
  );
}

export function removeAccountantClientFolder(
  folders: readonly AccountantClientFolder[],
  folderId: string,
): AccountantClientFolder[] {
  return folders.filter((folder) => folder.id !== folderId);
}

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
  if (!clientId) return "new-product";

  const client = ACCOUNTANT_CLIENTS.find((entry) => entry.id === clientId);
  if (client?.navigation) return client.navigation;
  if (client) return "new-product";

  return ACCOUNTANT_PROSPECT_NAVIGATION[clientId] ?? "new-product";
}

/** All clients list — Accounting (new product IA) or Sole Trader. */
export function getAccountantClientTypeLabel(clientId: string | null | undefined): string {
  return ACCOUNTANT_CLIENT_TYPE_LABELS[getAccountantClientNavigation(clientId)];
}

/** Practice list — only sole-trader clients open books from the All clients table. */
export function isAccountantClientBooksClickable(clientId: string | null | undefined): boolean {
  if (!clientId || !isAccountantClientId(clientId)) return false;
  return getAccountantClientNavigation(clientId) === "sole-trader";
}
