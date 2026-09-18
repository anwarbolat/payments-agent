// MOCK DATA — replace with HMRC obligations and accounting API responses.

import { ACCOUNTING_NAV_PAGE_SUBTITLES } from "../../data/accountingNavPagesData";

export type TaxDetailSummary = {
  title: string;
  value: string;
  support: string;
  trend?: "up" | "down";
};

export type TaxDetailActivity = {
  id: string;
  actor: string;
  timestamp: string;
  title: string;
  preview: string;
};

export type TaxDetailTable = {
  title: string;
  context?: string;
  columns: string[];
  rows: string[][];
  emphasizedRow?: number;
};

export type TaxDetailPanel = {
  id: string;
  label: string;
  title: string;
  context?: string;
  table?: TaxDetailTable;
  obligations?: TaxDetailObligation[];
};

export type TaxDetailObligation = {
  title: string;
  subtitle: string;
  amountLabel: string;
  amount: string;
  status: string;
  progress?: string;
  actionLabel: string;
};

export type TaxDetailPageConfig = {
  kind: "income-tax" | "cis";
  title: string;
  pageSubtitle: string;
  tabAriaLabel: string;
  attention: {
    title: string;
    subtitle: string;
    estimate: string;
    actionLabel: string;
  };
  currentPanel: {
    id: string;
    label: string;
    summaries: TaxDetailSummary[];
    table: TaxDetailTable;
    declaration: string;
    submitLabel: string;
    successTitle: string;
    successCopy: string;
  };
  activityTitle: string;
  activities: TaxDetailActivity[];
  panels: TaxDetailPanel[];
};

export const CIS_PAGE: TaxDetailPageConfig = {
  kind: "cis",
  title: "Construction Industry Scheme",
  pageSubtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/tax/cis"],
  tabAriaLabel: "Construction Industry Scheme sections",
  attention: {
    title: "2 CIS items to review before submitting",
    subtitle:
      "One subcontractor needs verifying and one payment is missing its materials amount.",
    estimate: "Estimated time to complete: 3 minutes",
    actionLabel: "Review return",
  },
  currentPanel: {
    id: "current-return",
    label: "Current return",
    summaries: [
      {
        title: "Current tax month",
        value: "6 Sep – 5 Oct 2026",
        support: "Return due: 19 Oct 2026",
      },
      {
        title: "Payments to subcontractors",
        value: "£16,840.00",
        support: "5 subcontractors included",
      },
      {
        title: "CIS deductions",
        value: "£2,420.00",
        support: "Pay HMRC electronically by 22 Oct",
      },
    ],
    table: {
      title: "Subcontractor payment breakdown",
      context: "Payments made during the tax month, excluding VAT",
      columns: [
        "Subcontractor",
        "CIS treatment",
        "Gross / materials",
        "Deduction",
        "Net paid",
      ],
      rows: [
        ["J Patel Electrical", "Verified · 20%", "£4,800.00 / £600.00", "£840.00", "£3,960.00"],
        ["North & Co Plumbing", "Verified · 20%", "£3,600.00 / £400.00", "£640.00", "£2,960.00"],
        ["Apex Joinery Ltd", "Gross status · 0%", "£3,200.00 / £800.00", "£0.00", "£3,200.00"],
        ["Riverside Scaffold", "Verified · 20%", "£2,940.00 / £340.00", "£520.00", "£2,420.00"],
        ["T Turner Decorating", "Check required · 20%", "£2,300.00 / £200.00", "£420.00", "£1,880.00"],
      ],
    },
    declaration:
      "I confirm the subcontractors were considered for employment status, verified where required, and the payment information is complete and correct.",
    submitLabel: "Submit CIS return to HMRC",
    successTitle: "CIS monthly return submitted",
    successCopy:
      "HMRC received the return for the tax month 6 September to 5 October 2026.",
  },
  activityTitle: "Recent CIS activity",
  activities: [
    {
      id: "cis-payment",
      actor: "Copilot",
      timestamp: "3:06 pm",
      title: "Added 3 subcontractor payments",
      preview: "Payments matched to J Patel Electrical and two other subcontractors",
    },
    {
      id: "cis-rate",
      actor: "HMRC",
      timestamp: "12:28 pm",
      title: "Confirmed Apex Joinery gross payment status",
      preview: "Verification result applied to future payments",
    },
    {
      id: "cis-statement",
      actor: "Copilot",
      timestamp: "Yesterday",
      title: "Sent 4 payment and deduction statements",
      preview: "Statements for the previous tax month were emailed",
    },
    {
      id: "cis-return",
      actor: "You",
      timestamp: "18 Aug",
      title: "Submitted the July monthly return",
      preview: "HMRC acknowledgement CIS-260818-0917 received",
    },
  ],
  panels: [
    {
      id: "returns",
      label: "Returns",
      title: "Monthly return schedule",
      context: "A return covers payments made from the 6th of one month to the 5th of the next.",
      obligations: [
        {
          title: "6 September to 5 October 2026",
          subtitle: "Due by 19 October 2026",
          amountLabel: "CIS deductions",
          amount: "£2,420.00",
          status: "Ready for review",
          progress: "92% complete",
          actionLabel: "Review return",
        },
        {
          title: "6 October to 5 November 2026",
          subtitle: "Due by 19 November 2026",
          amountLabel: "CIS deductions",
          amount: "Not started",
          status: "Upcoming",
          actionLabel: "View period",
        },
        {
          title: "6 November to 5 December 2026",
          subtitle: "Due by 19 December 2026",
          amountLabel: "CIS deductions",
          amount: "Not started",
          status: "Upcoming",
          actionLabel: "View period",
        },
      ],
    },
    {
      id: "subcontractors",
      label: "Subcontractors",
      title: "CIS subcontractors",
      context: "Verification determines the deduction rate to apply before payment.",
      table: {
        title: "Registered subcontractors",
        columns: ["Subcontractor", "UTR", "Verification status", "Deduction rate", "Verification number"],
        rows: [
          ["J Patel Electrical", "••••• 18420", "Verified", "20%", "V18420931"],
          ["North & Co Plumbing", "••••• 92714", "Verified", "20%", "V92714604"],
          ["Apex Joinery Ltd", "••••• 44018", "Gross payment status", "0%", "V44018726"],
          ["Riverside Scaffold", "••••• 68103", "Verified", "20%", "V68103352"],
          ["T Turner Decorating", "••••• 55290", "Verification needed", "30% until verified", "—"],
        ],
      },
    },
    {
      id: "statements",
      label: "Statements",
      title: "Payment and deduction statements",
      context: "Provide a statement to every subcontractor from whom a CIS deduction is made.",
      table: {
        title: "Statements for 6 August to 5 September 2026",
        columns: ["Subcontractor", "Gross payment", "Materials", "Deduction", "Delivery status"],
        rows: [
          ["J Patel Electrical", "£4,200.00", "£520.00", "£736.00", "Sent 12 Sep"],
          ["North & Co Plumbing", "£3,180.00", "£360.00", "£564.00", "Sent 12 Sep"],
          ["Riverside Scaffold", "£2,740.00", "£300.00", "£488.00", "Sent 12 Sep"],
          ["T Turner Decorating", "£1,980.00", "£180.00", "£360.00", "Needs sending"],
        ],
      },
    },
    {
      id: "history",
      label: "History",
      title: "Submitted CIS returns",
      context: "Previously submitted returns can be reviewed and amended where needed.",
      table: {
        title: "Return history",
        columns: ["Tax month", "Submitted", "Payments", "Deductions", "Status"],
        rows: [
          ["6 Aug – 5 Sep 2026", "18 Sep 2026", "£12,100.00", "£2,148.00", "Submitted"],
          ["6 Jul – 5 Aug 2026", "18 Aug 2026", "£14,860.00", "£2,620.00", "Submitted"],
          ["6 Jun – 5 Jul 2026", "17 Jul 2026", "£11,420.00", "£1,984.00", "Amended 22 Jul"],
          ["6 May – 5 Jun 2026", "16 Jun 2026", "£0.00", "£0.00", "Nil return"],
        ],
      },
    },
  ],
};
