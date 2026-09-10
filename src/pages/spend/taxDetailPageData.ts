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

export const INCOME_TAX_PAGE: TaxDetailPageConfig = {
  kind: "income-tax",
  title: "Income Tax",
  pageSubtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/tax/income-tax"],
  tabAriaLabel: "Income Tax sections",
  attention: {
    title: "3 items to review before your quarterly update",
    subtitle:
      "Copilot found two expenses without categories and one income item that needs checking.",
    estimate: "Estimated time to complete: 4 minutes",
    actionLabel: "Review update",
  },
  currentPanel: {
    id: "current-update",
    label: "Current update",
    summaries: [
      {
        title: "Current update",
        value: "6 Apr – 5 Oct 2026",
        support: "Update due: 7 Nov 2026",
      },
      {
        title: "Business income",
        value: "£85,560.00",
        support: "Digital records up to date",
      },
      {
        title: "Estimated tax",
        value: "£7,870.00",
        support: "6% up from last estimate",
        trend: "up",
      },
    ],
    table: {
      title: "Quarterly update summary",
      context: "Cumulative totals from 6 April to 5 October 2026",
      columns: ["Category", "Amount"],
      rows: [
        ["Turnover", "£84,320.00"],
        ["Other business income", "£1,240.00"],
        ["Cost of goods bought for resale", "−£20,480.00"],
        ["Staff costs", "−£12,920.00"],
        ["Premises costs", "−£5,840.00"],
        ["Travel and vehicle expenses", "−£1,260.00"],
        ["Other allowable business expenses", "−£2,220.00"],
        ["Estimated taxable profit", "£42,840.00"],
      ],
      emphasizedRow: 7,
    },
    declaration:
      "I confirm this quarterly update reflects the digital records for my self-employment income and expenses.",
    submitLabel: "Send update to HMRC",
    successTitle: "Quarterly update sent to HMRC",
    successCopy:
      "Your cumulative income and expense totals for 6 April to 5 October 2026 have been received.",
  },
  activityTitle: "Recent Income Tax activity",
  activities: [
    {
      id: "income-expenses",
      actor: "Copilot",
      timestamp: "2:18 pm",
      title: "Categorised 18 business expenses",
      preview: "Allowable expenses updated in your current quarterly totals",
    },
    {
      id: "income-estimate",
      actor: "Copilot",
      timestamp: "11:42 am",
      title: "Updated your estimated tax bill",
      preview: "Latest income and expense records included in the estimate",
    },
    {
      id: "income-bank",
      actor: "You",
      timestamp: "Yesterday",
      title: "Confirmed £1,240 of other business income",
      preview: "The income is included in your 2026 to 2027 records",
    },
    {
      id: "income-q1",
      actor: "HMRC",
      timestamp: "4 Aug",
      title: "First quarterly update received",
      preview: "Submission reference MTD-IT-260804-1842",
    },
  ],
  panels: [
    {
      id: "quarterly-updates",
      label: "Quarterly updates",
      title: "Quarterly updates for 2026 to 2027",
      context: "Updates are cumulative and summarise your digital income and expense records.",
      obligations: [
        {
          title: "6 April to 5 July 2026",
          subtitle: "Submitted on 4 August 2026",
          amountLabel: "Business income",
          amount: "£42,680.00",
          status: "Received by HMRC",
          actionLabel: "View update",
        },
        {
          title: "6 April to 5 October 2026",
          subtitle: "Due by 7 November 2026",
          amountLabel: "Business income",
          amount: "£85,560.00",
          status: "Ready for review",
          progress: "92% complete",
          actionLabel: "Review update",
        },
        {
          title: "6 April 2026 to 5 January 2027",
          subtitle: "Due by 7 February 2027",
          amountLabel: "Business income",
          amount: "Not started",
          status: "Upcoming",
          actionLabel: "View period",
        },
        {
          title: "6 April 2026 to 5 April 2027",
          subtitle: "Due by 7 May 2027",
          amountLabel: "Business income",
          amount: "Not started",
          status: "Upcoming",
          actionLabel: "View period",
        },
      ],
    },
    {
      id: "tax-estimate",
      label: "Tax estimate",
      title: "Estimated tax calculation",
      context: "Based on the digital records received so far; this is not a final tax bill.",
      table: {
        title: "Estimate for 2026 to 2027",
        columns: ["Calculation", "Estimated amount"],
        rows: [
          ["Estimated taxable profit", "£42,840.00"],
          ["Personal allowance applied", "−£12,570.00"],
          ["Estimated Income Tax", "£6,054.00"],
          ["Estimated National Insurance contributions", "£1,816.00"],
          ["Estimated total to pay", "£7,870.00"],
        ],
        emphasizedRow: 4,
      },
    },
    {
      id: "tax-return",
      label: "Tax return",
      title: "Tax return for 2026 to 2027",
      context: "Your annual tax return is due by 31 January 2028.",
      table: {
        title: "Return readiness",
        columns: ["Section", "Status"],
        rows: [
          ["Self-employment income and expenses", "In progress"],
          ["Quarterly updates", "1 of 4 sent"],
          ["Other income", "Needs review"],
          ["Allowances and tax reliefs", "Not started"],
          ["CIS deductions suffered", "£3,240 recorded"],
          ["Final declaration", "Available after 5 April 2027"],
        ],
      },
    },
    {
      id: "payments",
      label: "Payments",
      title: "Income Tax payments",
      context: "Upcoming dates are based on your current estimate and may change.",
      obligations: [
        {
          title: "Balancing payment and first payment on account",
          subtitle: "Due by 31 January 2028",
          amountLabel: "Estimated payment",
          amount: "£11,805.00",
          status: "Not yet due",
          actionLabel: "View estimate",
        },
        {
          title: "Second payment on account",
          subtitle: "Due by 31 July 2028",
          amountLabel: "Estimated payment",
          amount: "£3,935.00",
          status: "Not yet due",
          actionLabel: "View estimate",
        },
      ],
    },
  ],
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
