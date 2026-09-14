// MOCK DATA — replace with real Copilot skill registry / slash-command definitions

export type AgentHubComposerSkill = {
  id: string;
  /** Shown on the skill chip (slash command) */
  slash: string;
  /** Optional display name in the skills list — overrides auto-formatted slash */
  label?: string;
  /** One-line helper shown beside the slash in the skills list */
  description: string;
  /** PROTOTYPE: full text placed in the ask box when the skill is chosen */
  fullSkill: string;
};

/** v3 Create quick action — slash skills shown under the ask box */
export const AGENT_HUB_CREATE_COMPOSER_SKILLS: AgentHubComposerSkill[] = [
  {
    id: "create-invoice",
    slash: "/create-invoice",
    description: "Create a sales invoice with line items, due date, and customer details.",
    fullSkill:
      "/create-invoice Create a sales invoice for a customer. Ask for all the information needed to create this.",
  },
  {
    id: "create-quote",
    slash: "/create-quote",
    description: "Create a sales quote with products, validity period, and pricing.",
    fullSkill:
      "/create-quote Create a quote for a customer. Ask for all the information to create this.",
  },
  {
    id: "create-estimate",
    slash: "/create-estimate",
    description: "Create an estimate for upcoming work and outline what may change later.",
    fullSkill:
      "/create-estimate Create an estimate for a customer. Ask for all the information to create this.",
  },
];

/** v3 Report — business performance and compliance views */
export const AGENT_HUB_REPORT_COMPOSER_SKILLS: AgentHubComposerSkill[] = [
  {
    id: "report-pl",
    slash: "/report-pl",
    label: "Report P&L",
    description: "Profit and loss for this month compared with last month.",
    fullSkill:
      "/report-pl Show me a profit and loss report for this month and compare it to last month. Highlight the biggest changes in revenue and costs.",
  },
  {
    id: "report-cashflow",
    slash: "/report-cashflow",
    description: "Cash coming in and going out over the next few weeks.",
    fullSkill:
      "/report-cashflow Build a cash flow view for the business. Show expected money in from sales and money out for bills and payroll over the next 30 days.",
  },
  {
    id: "report-aged-debt",
    slash: "/report-aged-debt",
    description: "Who owes us money and how overdue each balance is.",
    fullSkill:
      "/report-aged-debt Produce an aged debtors report. List customers with outstanding invoices grouped by how overdue they are, with totals in GBP.",
  },
  {
    id: "report-vat",
    slash: "/report-vat",
    label: "Report VAT",
    description: "VAT collected and paid ready for the next return.",
    fullSkill:
      "/report-vat Summarise VAT for the current quarter. Show output tax on sales, input tax on purchases, and the net amount due to HMRC.",
  },
];

/** v3 Chase — follow up on money customers owe */
export const AGENT_HUB_CHASE_COMPOSER_SKILLS: AgentHubComposerSkill[] = [
  {
    id: "chase-overdue",
    slash: "/chase-overdue",
    description: "Prioritise overdue invoices and draft polite chasers.",
    fullSkill:
      "/chase-overdue List all overdue sales invoices. Sort by amount and days late, then draft a friendly chase email for the largest balance first.",
  },
  {
    id: "chase-customer",
    slash: "/chase-customer",
    description: "Follow up one customer about their outstanding balance.",
    fullSkill:
      "/chase-customer Help me chase a customer about their outstanding invoices. Ask which customer, then summarise what they owe and draft a payment reminder.",
  },
  {
    id: "chase-before-due",
    slash: "/chase-before-due",
    description: "Remind customers before an invoice due date.",
    fullSkill:
      "/chase-before-due Find invoices due in the next seven days. Draft short reminder emails so customers can pay on time.",
  },
  {
    id: "chase-statement",
    slash: "/chase-statement",
    description: "Send a statement of account with everything they still owe.",
    fullSkill:
      "/chase-statement Prepare a customer statement showing all open invoices and credits. Ask for the customer name, then draft an email to send with the statement attached.",
  },
];

/** Skill id — wired in Ask Sage Copilot to the bank-transactions-review workflow. */
export const AGENT_HUB_RECONCILE_AUTOCATEGORISED_SINCE_LOGIN_SKILL_ID =
  "reconcile-autocategorised-since-login";

/** v3 Reconcile — match bank activity to the books */
export const AGENT_HUB_RECONCILE_COMPOSER_SKILLS: AgentHubComposerSkill[] = [
  {
    id: AGENT_HUB_RECONCILE_AUTOCATEGORISED_SINCE_LOGIN_SKILL_ID,
    slash: "/reconcile-autocategorised-since-login",
    label: "Review auto-reconciled",
    description: "Transactions Copilot reconciled since you last logged in.",
    fullSkill:
      "/reconcile-autocategorised-since-login Review transactions Copilot automatically reconciled since I last logged in.",
  },
  {
    id: "reconcile-unmatched",
    slash: "/reconcile-unmatched",
    description: "Work through bank lines that are not matched yet.",
    fullSkill:
      "/reconcile-unmatched Show unmatched transactions on the business bank account. For each one, suggest the most likely invoice, bill, or transfer to match it to.",
  },
  {
    id: "reconcile-feed",
    slash: "/reconcile-feed",
    description: "Review new bank feed items and confirm matches.",
    fullSkill:
      "/reconcile-feed Walk me through new bank feed transactions from the last few days. Help me confirm or create the right matches in Sage.",
  },
  {
    id: "reconcile-petty-cash",
    slash: "/reconcile-petty-cash",
    description: "Bring petty cash spend in line with receipts.",
    fullSkill:
      "/reconcile-petty-cash Help me reconcile the petty cash account. Ask what receipts I have and match them to withdrawals so the balance is correct.",
  },
  {
    id: "reconcile-month-end",
    slash: "/reconcile-month-end",
    description: "Close the month with the bank reconciled to the ledger.",
    fullSkill:
      "/reconcile-month-end Check whether the main business bank account is fully reconciled for last month. List anything still outstanding and what I should do next.",
  },
];

/** v3 Pay — supplier and statutory payments */
export const AGENT_HUB_PAY_COMPOSER_SKILLS: AgentHubComposerSkill[] = [
  {
    id: "pay-bills-due",
    slash: "/pay-bills-due",
    description: "Pay supplier bills that are due or overdue.",
    fullSkill:
      "/pay-bills-due List supplier bills due this week and overdue. Show totals in GBP and help me prepare payment for the ones already approved.",
  },
  {
    id: "pay-batch",
    slash: "/pay-batch",
    description: "Run a batch payment for several approved bills.",
    fullSkill:
      "/pay-batch Help me pay a batch of approved supplier bills in one go. Ask which suppliers to include and confirm the payment date and bank account.",
  },
  {
    id: "pay-payroll",
    slash: "/pay-payroll",
    description: "Review the payroll run before paying staff.",
    fullSkill:
      "/pay-payroll Review the upcoming payroll run. Summarise net pay, PAYE, and pension totals and confirm what will leave the bank account.",
  },
  {
    id: "pay-hmrc",
    slash: "/pay-hmrc",
    description: "Prepare PAYE or VAT payments to HMRC.",
    fullSkill:
      "/pay-hmrc Help me prepare a payment to HMRC. Ask whether this is PAYE or VAT, show what is due, and remind me of the deadline.",
  },
];

/** Business feed v2 “My workflows” — empty until the user saves a workflow. */
export const AGENT_HUB_MY_SKILLS_COMPOSER_SKILLS: AgentHubComposerSkill[] = [];

export const AGENT_HUB_COMPOSER_SKILLS_BY_QUICK_ACTION: Record<
  string,
  AgentHubComposerSkill[]
> = {
  "my-skills": AGENT_HUB_MY_SKILLS_COMPOSER_SKILLS,
  create: AGENT_HUB_CREATE_COMPOSER_SKILLS,
  report: AGENT_HUB_REPORT_COMPOSER_SKILLS,
  chase: AGENT_HUB_CHASE_COMPOSER_SKILLS,
  reconcile: AGENT_HUB_RECONCILE_COMPOSER_SKILLS,
  pay: AGENT_HUB_PAY_COMPOSER_SKILLS,
};

const SKILL_PICKER_LIST_LABELS: Record<string, string> = {
  "my-skills": "My workflows",
  create: "Create skills",
  report: "Report skills",
  chase: "Chase skills",
  reconcile: "Reconcile skills",
  pay: "Pay skills",
};

export function getAgentHubComposerSkillsForQuickAction(
  quickActionId: string,
): AgentHubComposerSkill[] {
  return AGENT_HUB_COMPOSER_SKILLS_BY_QUICK_ACTION[quickActionId] ?? [];
}

export function getAgentHubComposerSkillPickerListLabel(quickActionId: string): string {
  return SKILL_PICKER_LIST_LABELS[quickActionId] ?? "Copilot skills";
}

/** Prompt text for the ask box — fullSkill without the leading slash command. */
export function getAgentHubComposerSkillPrompt(skill: AgentHubComposerSkill): string {
  if (skill.fullSkill.startsWith(skill.slash)) {
    return skill.fullSkill.slice(skill.slash.length).trimStart();
  }
  return skill.fullSkill.replace(/^\/\S+\s*/, "").trimStart();
}
