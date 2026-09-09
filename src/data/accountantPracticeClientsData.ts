// MOCK DATA — replace with real practice client API responses.

import { ACCOUNTANT_CLIENTS } from "./accountantClientsData";

export const ACCOUNTANT_CLIENT_LIST_PATH = "/clients";

export type AccountantPracticeClientKind = "client" | "prospect";

export type AccountantClientHealth =
  | "critical"
  | "needs-attention"
  | "at-risk"
  | "on-track";

export type AccountantClientWork =
  | "overdue"
  | "blocked"
  | "due-this-week"
  | "awaiting-review"
  | "awaiting-client";

export type AccountantClientDeadline =
  | "mtd-q1-reports"
  | "vat-returns"
  | "payroll-submissions";

export type AccountantClientListView =
  | AccountantClientHealth
  | AccountantClientWork
  | AccountantClientDeadline;

export type AccountantPracticeClient = {
  id: string;
  name: string;
  kind: AccountantPracticeClientKind;
  health?: AccountantClientHealth;
  work?: AccountantClientWork;
  deadline?: AccountantClientDeadline;
};

export type AccountantClientSummaryLink = {
  id: AccountantClientListView;
  label: string;
  tone?: "negative";
};

export type AccountantClientSummarySection = {
  id: "health" | "work" | "deadlines";
  title: string;
  links: AccountantClientSummaryLink[];
};

const ADDITIONAL_CLIENT_NAMES = [
  "Canny Cakes Ltd",
  "Flat Cap Coffee Co",
  "Horizon Design Ltd",
  "Luigi's Tyre Shop",
  "Belmont Kitchens Ltd",
  "Southbank Joinery Ltd",
  "Peckham Provisions Ltd",
  "Quayside Catering Ltd",
  "Willow & Fern Interiors Ltd",
  "Northgate Plumbing Ltd",
  "Amberly Bookkeeping Ltd",
  "Riverside Bistro Ltd",
  "Hampstead Cycle Works Ltd",
  "Oakridge Veterinary Practice Ltd",
  "Brighton Road Dental Ltd",
  "Canal Side Brewing Ltd",
  "Maple Court Solicitors LLP",
  "Ashford Garden Rooms Ltd",
  "Kite Hill Architects Ltd",
  "Borough Market Flowers Ltd",
  "Tindle Electrical Ltd",
  "Wren & Co. Tailors Ltd",
  "Silvermere Leisure Ltd",
  "Dockland Print Co Ltd",
  "Fairfield Nursery Ltd",
  "St. Ives Surf School Ltd",
  "Copperfield Antiques Ltd",
  "Nene Valley Farm Shop Ltd",
  "Larkspur Wellness Ltd",
] as const;

const PROSPECT_NAMES = [
  "Oakwell Advisory Ltd",
  "Harrow Lane Dental Practice",
  "Quay Street Studios Ltd",
  "Pinnacle Roofing Co",
] as const;

export const ACCOUNTANT_CLIENT_HEALTH_LABELS: Record<AccountantClientHealth, string> = {
  critical: "Critical",
  "needs-attention": "Needs attention",
  "at-risk": "At risk",
  "on-track": "On track",
};

export const ACCOUNTANT_CLIENT_WORK_LABELS: Record<AccountantClientWork, string> = {
  overdue: "Overdue",
  blocked: "Blocked",
  "due-this-week": "Due this week",
  "awaiting-review": "Awaiting review",
  "awaiting-client": "Awaiting client",
};

export const ACCOUNTANT_CLIENT_DEADLINE_LABELS: Record<AccountantClientDeadline, string> = {
  "mtd-q1-reports": "MTD Q1 Reports",
  "vat-returns": "VAT Returns",
  "payroll-submissions": "Payroll Submissions",
};

export const ACCOUNTANT_CLIENT_LIST_VIEW_LABELS: Record<AccountantClientListView, string> = {
  ...ACCOUNTANT_CLIENT_HEALTH_LABELS,
  ...ACCOUNTANT_CLIENT_WORK_LABELS,
  ...ACCOUNTANT_CLIENT_DEADLINE_LABELS,
};

export const ACCOUNTANT_CLIENT_SUMMARY_SECTIONS: AccountantClientSummarySection[] = [
  {
    id: "health",
    title: "Client Health",
    links: [
      { id: "critical", label: "Critical", tone: "negative" },
      { id: "needs-attention", label: "Needs Attention" },
      { id: "at-risk", label: "At risk" },
      { id: "on-track", label: "On track" },
    ],
  },
  {
    id: "work",
    title: "Work overview",
    links: [
      { id: "overdue", label: "Overdue", tone: "negative" },
      { id: "blocked", label: "Blocked", tone: "negative" },
      { id: "due-this-week", label: "Due this week" },
      { id: "awaiting-review", label: "Awaiting review" },
      { id: "awaiting-client", label: "Awaiting client" },
    ],
  },
  {
    id: "deadlines",
    title: "Deadlines (Next 30 days)",
    links: [
      { id: "mtd-q1-reports", label: "MTD Q1 Reports" },
      { id: "vat-returns", label: "VAT Returns" },
      { id: "payroll-submissions", label: "Payroll Submissions" },
    ],
  },
];

function slugFromName(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function healthForIndex(index: number): AccountantClientHealth {
  if (index < 3) return "critical";
  if (index < 7) return "needs-attention";
  if (index < 19) return "at-risk";
  return "on-track";
}

function workForIndex(index: number): AccountantClientWork | undefined {
  if (index < 1) return "overdue";
  if (index < 4) return "blocked";
  if (index < 19) return "due-this-week";
  if (index < 25) return "awaiting-review";
  if (index < 31) return "awaiting-client";
  return undefined;
}

function deadlineForIndex(index: number): AccountantClientDeadline | undefined {
  if (index < 14) return "mtd-q1-reports";
  if (index < 21) return "vat-returns";
  if (index < 33) return "payroll-submissions";
  return undefined;
}

function buildClient(id: string, name: string, index: number): AccountantPracticeClient {
  return {
    id,
    name,
    kind: "client",
    health: healthForIndex(index),
    work: workForIndex(index),
    deadline: deadlineForIndex(index),
  };
}

function buildPracticeClients(): AccountantPracticeClient[] {
  const namedClients = ACCOUNTANT_CLIENTS.map((client, index) =>
    buildClient(client.id, client.name, index),
  );
  const extraClients = ADDITIONAL_CLIENT_NAMES.map((name, offset) => {
    const index = ACCOUNTANT_CLIENTS.length + offset;
    return buildClient(slugFromName(name), name, index);
  });
  const prospects = PROSPECT_NAMES.map((name) => ({
    id: slugFromName(name),
    name,
    kind: "prospect" as const,
  }));

  return [...namedClients, ...extraClients, ...prospects];
}

/** Full practice list for Accountant Home Summary and the Clients page. */
export const ACCOUNTANT_PRACTICE_CLIENTS: AccountantPracticeClient[] = buildPracticeClients();

export function isAccountantClientListView(value: unknown): value is AccountantClientListView {
  return typeof value === "string" && value in ACCOUNTANT_CLIENT_LIST_VIEW_LABELS;
}

export function practiceClientMatchesView(
  client: AccountantPracticeClient,
  view: AccountantClientListView,
): boolean {
  return client.health === view || client.work === view || client.deadline === view;
}

export function countPracticeClientsByView(view: AccountantClientListView): number {
  return ACCOUNTANT_PRACTICE_CLIENTS.filter((client) => practiceClientMatchesView(client, view)).length;
}

export function countPracticeClientsByKind(kind: AccountantPracticeClientKind): number {
  return ACCOUNTANT_PRACTICE_CLIENTS.filter((client) => client.kind === kind).length;
}

export function getAccountantClientListPath(view?: AccountantClientListView): string {
  if (!view) return ACCOUNTANT_CLIENT_LIST_PATH;
  return `${ACCOUNTANT_CLIENT_LIST_PATH}?view=${view}`;
}
