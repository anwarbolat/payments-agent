import {
  IconAddressBook,
  IconBuildingBank,
  IconCash,
  IconCashBanknote,
  IconChartBar,
  IconDeviceMobile,
  IconFileInvoice,
  IconNavigation,
  IconPlugConnected,
  IconReceiptTax,
  IconReportMoney,
  IconUpload,
  IconUserPlus,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";
import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import type { AgentHubTask } from "./agentHubData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import { formatClockTime } from "../utils/mockDates";
import {
  buildGettingStartedSeededState,
  getGettingStartedWorkflowId,
} from "./welcomeGettingStartedSeeds";

export type WelcomeGettingStartedGroupId =
  | "banking"
  | "invoicing"
  | "tax"
  | "payroll"
  | "insight"
  | "app";

export type WelcomeGettingStartedGroup = {
  id: WelcomeGettingStartedGroupId;
  label: string;
  description: string;
};

/** Ordered sections on the personalised plan page. */
export const WELCOME_GETTING_STARTED_GROUPS: WelcomeGettingStartedGroup[] = [
  {
    id: "banking",
    label: "Banking and transactions",
    description: "Get money movements flowing into Sage.",
  },
  {
    id: "tax",
    label: "Tax and your accountant",
    description: "Stay compliant and share the work.",
  },
  {
    id: "payroll",
    label: "Payroll and HR",
    description: "Pay your team and keep people records in one place.",
  },
  {
    id: "insight",
    label: "Reporting and growth",
    description: "See how the business is doing and plan ahead.",
  },
  {
    id: "app",
    label: "Around the app",
    description: "Find your way around Sage and stay connected on the go.",
  },
];

/** Personalised plan illustrations — shared skeleton UI style. */
const ILLUSTRATIONS = {
  bank: "/icons/onboarding-plan-bank-recommendation.jpg",
  transactions: "/icons/onboarding-plan-transactions-recommendation.jpg",
  reporting: "/icons/onboarding-plan-reporting-recommendation.jpg",
  invoiceBrand: "/icons/onboarding-invoice-brand-recommendation.jpg",
  invoicePayment: "/icons/onboarding-invoice-payment-setup-recommendation.jpg",
  invoiceDebt: "/icons/onboarding-invoice-debt-chase-recommendation.jpg",
  accountant: "/icons/onboarding-plan-accountant-recommendation.jpg",
  mtd: "/icons/onboarding-plan-mtd-recommendation.jpg",
} as const;

export type WelcomeGettingStartedTask = {
  id: string;
  title: string;
  description: string;
  intentIds: string[];
  groupId: WelcomeGettingStartedGroupId;
  icon: Icon;
  illustrationSrc: string;
  workflowPrompt: string;
  /** Navigate within the product instead of opening Copilot. */
  navigatePath?: string;
  /** Open the companion mobile app download dialog. */
  opensCompanionAppDialog?: boolean;
  seededWorkflowId?: CopilotWorkflowId;
  usesWelcomeSeed?: boolean;
};

export const WELCOME_GETTING_STARTED_TASKS: WelcomeGettingStartedTask[] = [
  {
    id: "connect-bank",
    title: "Connect your bank",
    description: "Bring transactions into Sage automatically.",
    intentIds: ["bookkeeping", "cash-flow"],
    groupId: "banking",
    icon: IconBuildingBank,
    illustrationSrc: ILLUSTRATIONS.bank,
    workflowPrompt: "Help me connect my business bank account to Sage.",
    usesWelcomeSeed: true,
  },
  {
    id: "add-transactions",
    title: "Add transactions",
    description: "Start with sales or expenses you already have.",
    intentIds: ["bookkeeping"],
    groupId: "banking",
    icon: IconUpload,
    illustrationSrc: ILLUSTRATIONS.transactions,
    workflowPrompt: "Help me add my first sales or expense transactions to Sage.",
  },
  {
    id: "explore-reporting",
    title: "Explore reporting",
    description: "Preview reports with sample business data.",
    intentIds: ["cash-flow"],
    groupId: "insight",
    icon: IconChartBar,
    illustrationSrc: ILLUSTRATIONS.reporting,
    workflowPrompt: "Show me a sample business health report for my company.",
    seededWorkflowId: "daily-health-brief",
  },
  {
    id: "get-paid-faster",
    title: "Get paid faster",
    description: "Add online payment options for customers.",
    intentIds: ["get-paid"],
    groupId: "invoicing",
    icon: IconCash,
    illustrationSrc: ILLUSTRATIONS.invoicePayment,
    workflowPrompt: "Help me get paid faster with online payment options.",
    seededWorkflowId: "outstanding-invoices-last-month",
  },
  {
    id: "create-invoice",
    title: "Create your first invoice",
    description: "Set up an invoice that is ready to send.",
    intentIds: ["first-invoice", "get-paid"],
    groupId: "invoicing",
    icon: IconFileInvoice,
    illustrationSrc: ILLUSTRATIONS.invoiceBrand,
    workflowPrompt: "Help me create my first invoice for Rose & Rye Bakery Ltd.",
    usesWelcomeSeed: true,
  },
  {
    id: "import-customers",
    title: "Import customers",
    description: "Bring your customer list into Sage.",
    intentIds: ["first-invoice", "get-paid"],
    groupId: "invoicing",
    icon: IconUsers,
    illustrationSrc: ILLUSTRATIONS.transactions,
    workflowPrompt: "Help me import my customer list into Sage.",
  },
  {
    id: "manage-overdue-debt",
    title: "Manage overdue debt",
    description: "Follow up unpaid invoices more consistently.",
    intentIds: ["get-paid", "cash-flow"],
    groupId: "invoicing",
    icon: IconReportMoney,
    illustrationSrc: ILLUSTRATIONS.invoiceDebt,
    workflowPrompt: "Help me follow up on overdue customer invoices.",
    seededWorkflowId: "outstanding-invoices-last-month",
  },
  {
    id: "connect-accountant",
    title: "Connect your accountant",
    description: "Give your accountant the access they need.",
    intentIds: ["accountant"],
    groupId: "tax",
    icon: IconUserPlus,
    illustrationSrc: ILLUSTRATIONS.accountant,
    workflowPrompt: "Help me connect my accountant to Sage.",
  },
  {
    id: "setup-mtd",
    title: "Set up Making Tax Digital",
    description: "Prepare digital records and HMRC submission.",
    intentIds: ["vat"],
    groupId: "tax",
    icon: IconReceiptTax,
    illustrationSrc: ILLUSTRATIONS.mtd,
    workflowPrompt: "Help me prepare for Making Tax Digital and HMRC submission.",
    seededWorkflowId: "review-vat-return",
  },
  {
    id: "setup-vat",
    title: "Set up VAT",
    description: "Configure your VAT settings and get ready for returns.",
    intentIds: ["vat"],
    groupId: "tax",
    icon: IconReceiptTax,
    illustrationSrc: ILLUSTRATIONS.mtd,
    workflowPrompt: "Help me set up and manage VAT in Sage.",
    seededWorkflowId: "review-vat-return",
  },
  {
    id: "setup-cis",
    title: "Set up CIS",
    description: "Configure CIS deductions and contractor payments.",
    intentIds: ["vat", "accountant"],
    groupId: "tax",
    icon: IconReceiptTax,
    illustrationSrc: ILLUSTRATIONS.accountant,
    workflowPrompt: "Help me set up CIS in Sage.",
  },
  {
    id: "setup-payroll",
    title: "Set up payroll",
    description: "Configure PAYE and get ready to pay your team.",
    intentIds: ["payroll"],
    groupId: "payroll",
    icon: IconCashBanknote,
    illustrationSrc: ILLUSTRATIONS.transactions,
    workflowPrompt: "Help me set up payroll and PAYE in Sage.",
  },
  {
    id: "add-employees",
    title: "Add employees",
    description: "Bring your team into Sage with roles and pay details.",
    intentIds: ["payroll", "hr"],
    groupId: "payroll",
    icon: IconUsers,
    illustrationSrc: ILLUSTRATIONS.accountant,
    workflowPrompt: "Help me add employees to Sage.",
  },
  {
    id: "run-first-pay-run",
    title: "Run your first pay run",
    description: "Process pay and send payslips to your team.",
    intentIds: ["payroll"],
    groupId: "payroll",
    icon: IconCashBanknote,
    illustrationSrc: ILLUSTRATIONS.bank,
    workflowPrompt: "Help me run my first pay run in Sage.",
  },
  {
    id: "setup-hr",
    title: "Set up HR",
    description: "Manage leave, timesheets, and employee documents.",
    intentIds: ["hr"],
    groupId: "payroll",
    icon: IconAddressBook,
    illustrationSrc: ILLUSTRATIONS.reporting,
    workflowPrompt: "Help me set up HR in Sage.",
  },
  {
    id: "explore-app-navigation",
    title: "Explore the app and its navigation",
    description: "See how the product is organised and choose the navigation that suits you.",
    intentIds: [],
    groupId: "app",
    icon: IconNavigation,
    illustrationSrc: ILLUSTRATIONS.reporting,
    workflowPrompt: "",
    navigatePath: "/settings/navigation",
  },
  {
    id: "manage-connectors",
    title: "Manage connectors",
    description: "Connect the tools and services your business already uses.",
    intentIds: [],
    groupId: "app",
    icon: IconPlugConnected,
    illustrationSrc: ILLUSTRATIONS.invoicePayment,
    workflowPrompt: "",
    navigatePath: PRODUCT_SHELL_ROUTES.connectors,
  },
  {
    id: "download-mobile-app",
    title: "Download the mobile app",
    description: "Take Sage with you and stay on top of work on the go.",
    intentIds: [],
    groupId: "app",
    icon: IconDeviceMobile,
    illustrationSrc: ILLUSTRATIONS.transactions,
    workflowPrompt: "",
    opensCompanionAppDialog: true,
  },
];

export function rankGettingStartedTasks(
  selectedIntentIds: string[],
): WelcomeGettingStartedTask[] {
  const selected = new Set(selectedIntentIds);
  const matched: WelcomeGettingStartedTask[] = [];
  const remaining: WelcomeGettingStartedTask[] = [];

  for (const task of WELCOME_GETTING_STARTED_TASKS) {
    const isMatched = task.intentIds.some((intentId) => selected.has(intentId));
    if (isMatched) {
      matched.push(task);
    } else {
      remaining.push(task);
    }
  }

  return [...matched, ...remaining];
}

export const WELCOME_GETTING_STARTED_FEATURED_COUNT = 0;

export type WelcomeGettingStartedPlan = {
  /** Strongest matches for the chosen intents, shown first. */
  featured: WelcomeGettingStartedTask[];
  /** Everything else, grouped in WELCOME_GETTING_STARTED_GROUPS order; empty groups omitted. */
  groups: { group: WelcomeGettingStartedGroup; tasks: WelcomeGettingStartedTask[] }[];
};

export function buildGettingStartedPlan(
  selectedIntentIds: string[],
): WelcomeGettingStartedPlan {
  const ranked = rankGettingStartedTasks(selectedIntentIds);
  const featured = ranked.slice(0, WELCOME_GETTING_STARTED_FEATURED_COUNT);
  const featuredIds = new Set(featured.map((task) => task.id));

  const groups = WELCOME_GETTING_STARTED_GROUPS.map((group) => ({
    group,
    tasks: WELCOME_GETTING_STARTED_TASKS.filter(
      (task) => task.groupId === group.id && !featuredIds.has(task.id),
    ),
  })).filter((entry) => entry.tasks.length > 0);

  return { featured, groups };
}

export function buildGettingStartedAgentHubTask(
  task: WelcomeGettingStartedTask,
): AgentHubTask {
  const now = new Date();
  const seededWorkflowId =
    task.seededWorkflowId ?? getGettingStartedWorkflowId(task.id);
  const seededState = task.usesWelcomeSeed
    ? buildGettingStartedSeededState(task.id)
    : undefined;

  return {
    id: `welcome-getting-started-${task.id}`,
    title: task.title,
    timestamp: formatClockTime(now.getHours(), now.getMinutes()),
    daysAgo: 0,
    lastActivityAt: now.getTime(),
    lastMessage: task.description,
    status: "completed",
    workflowPrompt: task.workflowPrompt,
    seededWorkflowId: seededState ? undefined : seededWorkflowId,
    seededState: seededState ?? undefined,
  };
}
