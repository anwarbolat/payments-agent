export const AGENTS_PAGE = {
  title: "Agents",
  subtitle: "Create and manage agents for finance work.",
  searchPlaceholder: "Search agents",
  searchAriaLabel: "Search agents",
  createLabel: "Create agent",
} as const;

export const AGENTS_TABS = [
  {
    id: "recently-used",
    label: "Recently used",
    panelId: "agents-panel-recently-used",
  },
  {
    id: "built-by-me",
    label: "My agents",
    panelId: "agents-panel-built-by-me",
  },
  {
    id: "sage-built",
    label: "By Sage",
    panelId: "agents-panel-sage-built",
  },
] as const;

export type AgentsTabId = (typeof AGENTS_TABS)[number]["id"];

export type AgentsHeroMessage = {
  author: string;
  text: string;
  variant: "user" | "agent";
};

export type AgentsHeroSlide = {
  id: string;
  shortLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  channel: string;
  domainLabel: string;
  messages: AgentsHeroMessage[];
};

export const AGENTS_HERO_SLIDES: AgentsHeroSlide[] = [
  {
    id: "accounting",
    shortLabel: "Accounting",
    title: "Chase overdue invoices without the chase-up",
    description:
      "An agent monitors your ledger, flags late payers, and drafts polite reminders ready to send.",
    ctaLabel: "Build an invoicing agent",
    channel: "# accounts",
    domainLabel: "Accounting",
    messages: [
      {
        author: "Sarah Chen",
        text: "Which invoices are overdue this week?",
        variant: "user",
      },
      {
        author: "Invoices Agent",
        text: "3 overdue totalling £4,820. I can draft reminders for Acme Ltd and Northside Co.",
        variant: "agent",
      },
    ],
  },
  {
    id: "payroll",
    shortLabel: "Payroll",
    title: "Answer payslip questions in Slack",
    description:
      "Give your team instant answers on payslips, tax codes, and leave — without filling HR inboxes.",
    ctaLabel: "Build a payroll agent",
    channel: "# payroll-help",
    domainLabel: "Payroll",
    messages: [
      {
        author: "Kyle Mayne",
        text: "Why is my tax code different this month?",
        variant: "user",
      },
      {
        author: "Payroll Agent",
        text: "Your code changed to 1257L after March's salary adjustment. Net pay increased by £42.",
        variant: "agent",
      },
    ],
  },
  {
    id: "bookkeeping",
    shortLabel: "Bookkeeping",
    title: "Categorise bank transactions automatically",
    description:
      "An agent learns your rules and suggests categories for uncoded entries before month-end close.",
    ctaLabel: "Build a bookkeeping agent",
    channel: "# bookkeeping",
    domainLabel: "Sage",
    messages: [
      {
        author: "Finance team",
        text: "Anything uncategorised from last week?",
        variant: "user",
      },
      {
        author: "Bookkeeping Agent",
        text: "12 transactions need review. 8 match your usual suppliers — shall I apply those?",
        variant: "agent",
      },
    ],
  },
];

export const AGENTS_HERO_ROTATION_MS = 6500;

type AgentsEmptyState = {
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction?: string;
};

export const AGENTS_EMPTY_STATES: Record<AgentsTabId, AgentsEmptyState> = {
  "recently-used": {
    title: "No recently used agents",
    description: "Create an agent or browse agents built by your team.",
    primaryAction: "Create agent",
    secondaryAction: "Browse team directory",
  },
  "built-by-me": {
    title: "No agents built by you",
    description: "Create your first agent to automate replies, follow-ups, and routine checks.",
    primaryAction: "Create agent",
  },
  "sage-built": {
    title: "Browse Sage built agents",
    description: "Start from ready-made agents designed for common small-business workflows.",
    primaryAction: "Browse Sage agents",
  },
};
