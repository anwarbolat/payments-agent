// MOCK DATA — replace with real API responses.

export type SageBuiltAgentDomain = "accounting" | "payroll" | "hr";

export type SageBuiltAgent = {
  id: string;
  name: string;
  description: string;
  domain: SageBuiltAgentDomain;
  imageSrc: string;
};

export const SAGE_BUILT_AGENT_DOMAINS: {
  id: SageBuiltAgentDomain;
  label: string;
}[] = [
  { id: "accounting", label: "Accounting" },
  { id: "payroll", label: "Payroll" },
  { id: "hr", label: "HR" },
];

export const SAGE_BUILT_AGENTS: SageBuiltAgent[] = [
  {
    id: "business-briefing",
    name: "Briefing agent",
    description:
      "Prepares your daily business briefing and surfaces what needs attention first.",
    domain: "accounting",
    imageSrc: "/agents/sage-built/business-briefing.svg",
  },
  {
    id: "invoice-chaser",
    name: "Invoice chaser",
    description:
      "Monitors overdue sales invoices and drafts polite payment reminders ready to send.",
    domain: "accounting",
    imageSrc: "/agents/sage-built/invoice-chaser.svg",
  },
  {
    id: "vat-return-helper",
    name: "VAT return helper",
    description:
      "Prepares VAT return figures and flags entries that need review before you submit.",
    domain: "accounting",
    imageSrc: "/agents/sage-built/vat-return-helper.svg",
  },
  {
    id: "bank-reconciliation",
    name: "Bank reconciliation",
    description:
      "Matches uncoded bank lines to invoices and expenses, ready for your approval.",
    domain: "accounting",
    imageSrc: "/agents/sage-built/bank-reconciliation.svg",
  },
  {
    id: "payslip-assistant",
    name: "Payslip assistant",
    description:
      "Answers payslip, tax code, and deductions questions for your team in Slack or Teams.",
    domain: "payroll",
    imageSrc: "/agents/sage-built/payslip-assistant.svg",
  },
  {
    id: "rti-monitor",
    name: "RTI monitor",
    description:
      "Watches RTI submissions and alerts you when payroll data is missing before the deadline.",
    domain: "payroll",
    imageSrc: "/agents/sage-built/rti-monitor.svg",
  },
  {
    id: "leave-balance-guide",
    name: "Leave balance guide",
    description:
      "Helps staff check annual leave balances and request time off without filling HR inboxes.",
    domain: "payroll",
    imageSrc: "/agents/sage-built/leave-balance-guide.svg",
  },
  {
    id: "onboarding-companion",
    name: "Onboarding companion",
    description:
      "Guides new starters through contracts, policies, and first-week tasks in one place.",
    domain: "hr",
    imageSrc: "/agents/sage-built/onboarding-companion.svg",
  },
  {
    id: "hr-policy-qa",
    name: "HR policy Q&A",
    description:
      "Instant answers on holiday, sickness, and workplace policies from your employee handbook.",
    domain: "hr",
    imageSrc: "/agents/sage-built/hr-policy-qa.svg",
  },
  {
    id: "absence-tracker",
    name: "Absence tracker",
    description:
      "Summarises team absences, patterns, and cover gaps for managers each week.",
    domain: "hr",
    imageSrc: "/agents/sage-built/absence-tracker.svg",
  },
];

export function filterSageBuiltAgents(agents: SageBuiltAgent[], query: string) {
  const normalised = query.trim().toLowerCase();
  if (!normalised) {
    return agents;
  }

  return agents.filter((agent) => {
    const domainLabel =
      SAGE_BUILT_AGENT_DOMAINS.find((domain) => domain.id === agent.domain)?.label ?? "";
    return (
      agent.name.toLowerCase().includes(normalised) ||
      agent.description.toLowerCase().includes(normalised) ||
      domainLabel.toLowerCase().includes(normalised)
    );
  });
}
