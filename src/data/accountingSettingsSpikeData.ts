// MOCK DATA — replace with real API responses / PRD-sourced plan benefits.

/** Plan shown on the Real settings spike (Free sole-trader). */
export const ACCOUNTING_SETTINGS_PLAN = {
  id: "free",
  name: "Free",
  /** One intro line: current plan value + upgrade tease (plan name is on the pill). */
  summary:
    "Core bookkeeping for sole traders getting started with Sage. Upgrade for CIS, unlimited auto-categorisation, and richer Income Tax tools.",
  upgradeLabel: "Upgrade",
  /** Five upgrade benefits aligned to the accounting modernisation PRD spike. */
  benefits: [
    "Unlimited Copilot auto-categorisation for bank transactions",
    "Construction Industry Scheme (CIS) deductions and monthly returns",
    "Connected payment providers so you get paid faster",
    "Full Making Tax Digital for Income Tax tools and reminders",
    "Advanced insights and reports for your business",
  ],
} as const;

export const ACCOUNTING_SETTINGS_PROMO = {
  ctaLabel: "Upgrade now",
} as const;

export const ACCOUNTING_SETTINGS_BUSINESS = {
  typeLabel: "Sole Trader",
  typeDescription: "Self-employed, reporting Income Tax as a sole trader.",
  switchLabel: "Switch business type",
  switchDialogTitle: "Switch business type",
  switchDialogBody:
    "This prototype only supports Sole trader. Landlord and other business types are not available here.",
  switchConfirmLabel: "Got it",
} as const;

export const ACCOUNTING_SETTINGS_AUTO_CATEGORISATION = {
  label: "Categorise transactions automatically",
  hint: "Copilot suggests a category for each new bank transaction. You can change any suggestion.",
} as const;

export const ACCOUNTING_SETTINGS_START_DATE = {
  label: "Accounting start date",
  /** Initial value for Carbon DateInput (`dd/MM/yyyy`). MTD Income Tax year begins 6 April. */
  initialValue: "06/04/2025",
  helper:
    "Making Tax Digital for Income Tax uses tax years that run from 6 April to 5 April. Your start date sets the first period Copilot and Income Tax tools use for this business.",
} as const;

export const ACCOUNTING_SETTINGS_STRIPE = {
  title: "Stripe",
  summary: "Accept online payments and bring payment activity into Sage.",
  benefits: [
    "Take card payments on sales invoices",
    "Payouts appear in your bank feed ready to categorise",
    "Fewer manual payment reconciliations",
  ],
  connectLabel: "Connect",
  connectedLabel: "Connected",
  disconnectLabel: "Disconnect",
  learnMoreLabel: "Learn more",
  learnMoreTitle: "Stripe payments",
  learnMoreBody:
    "Connect Stripe to collect payments from customers and sync payouts into Sage. Full Stripe onboarding is not simulated in this prototype — Connect toggles a connected state for review.",
} as const;

export const ACCOUNTING_SETTINGS_CIS = {
  title: "Construction Industry Scheme (CIS)",
  summary: "Track subcontractor deductions and submit monthly returns to HMRC.",
  benefits: [
    "Record CIS deductions on contractor payments",
    "Submit monthly CIS returns to HMRC",
    "Produce statements for your subcontractors",
  ],
  /** Free plan locks CIS — show disabled controls + upgrade, not a broken empty state. */
  gatedOnFree: true,
  gateLabel: "Included on paid plans",
  learnMoreLabel: "Learn more",
  learnMoreTitle: "CIS in Sage",
  learnMoreBody:
    "CIS helps construction businesses manage subcontractor tax deductions and monthly HMRC returns. Upgrade from Free to unlock CIS settings and filing tools.",
  upgradeLabel: "Upgrade now",
  enableLabel: "Turn on CIS",
} as const;

export const ACCOUNTING_SETTINGS_UPGRADE_DIALOG = {
  title: "Upgrade your plan",
  body: "Billing and checkout are not connected in this prototype. In product, this would open the upgrade journey for your business.",
  confirmLabel: "Close",
} as const;
