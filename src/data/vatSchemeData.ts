// MOCK DATA — replace with real scheme recommendation responses

export const VAT_SCHEME_RECOMMENDATION = {
  title: "Sage Copilot found a better VAT scheme",
  subtitle:
    "Based on your recent VAT returns, switching schemes could reduce your VAT costs by an estimated £1,500 per year.",
  estimate: "Estimated time to complete: 5 minutes",
  actionLabel: "See comparison",
} as const;

export type VatSchemeComparisonDocument = {
  title: string;
  summaryLabel: string;
  annualSaving: string;
  estimate: string;
  currentScheme: {
    label: string;
    name: string;
    description: string;
  };
  recommendedScheme: {
    label: string;
    name: string;
    description: string;
  };
  rows: readonly {
    label: string;
    current: string;
    recommended: string;
  }[];
  details: readonly {
    id: string;
    title: string;
    body: string;
  }[];
  disclaimer: string;
};

export const VAT_SCHEME_COMPARISON: VatSchemeComparisonDocument = {
  title: "VAT scheme comparison",
  summaryLabel: "Potential annual saving",
  annualSaving: "£1,500 per year",
  estimate: VAT_SCHEME_RECOMMENDATION.estimate,
  currentScheme: {
    label: "Your current scheme",
    name: "Standard VAT accounting",
    description: "VAT is accounted for when invoices are raised or received.",
  },
  recommendedScheme: {
    label: "Recommended scheme",
    name: "Cash accounting scheme",
    description: "VAT is accounted for when customers pay and suppliers are paid.",
  },
  rows: [
    {
      label: "VAT calculation",
      current: "When invoices are raised or received",
      recommended: "When cash is received or paid",
    },
    {
      label: "Estimated annual VAT cost",
      current: "£12,850",
      recommended: "£11,350",
    },
    {
      label: "Cash flow",
      current: "VAT can be due before a customer pays",
      recommended: "VAT follows the payment date",
    },
    {
      label: "Return frequency",
      current: "Quarterly",
      recommended: "Quarterly",
    },
    {
      label: "Why it fits",
      current: "Your existing setup",
      recommended: "Better aligned to your recent payment patterns",
    },
  ],
  details: [
    {
      id: "estimate-method",
      title: "How the estimate was calculated",
      body:
        "Copilot compared the VAT timing and payment patterns in your recent returns. The saving is an estimate, not a guaranteed outcome, and may change as your sales and purchases change.",
    },
    {
      id: "what-changes",
      title: "What would change",
      body:
        "Your VAT is paid when invoices are settled rather than when they are issued. This can improve cash flow when customers take longer to pay, while keeping your quarterly return schedule.",
    },
    {
      id: "eligibility",
      title: "Eligibility and considerations",
      body:
        "You will need to meet HMRC eligibility requirements and keep payment records up to date. An accountant can confirm whether the recommended scheme is right for your business.",
    },
  ],
  disclaimer:
    "This comparison is based on your recent activity and is for information only. It is not professional tax advice.",
};
