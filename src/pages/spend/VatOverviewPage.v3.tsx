import { useState } from "react";
import { IconArrowLeft } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { Link, useNavigate } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import SegmentedPageTabList from "../../components/product-tabs/SegmentedPageTabList";
import VatPaymentsTable, {
  type VatPaymentTableItem,
} from "../../components/vat-payments/VatPaymentsTable";
import { downloadVatPaymentsCsv } from "../../utils/downloadVatPaymentsCsv";
import VatPageV3 from "./VatPage.v3";
import VatReturnHeader from "./VatReturnHeader";
import VatSummaryCards from "./VatSummaryCards";
import VatAttentionCard from "./VatAttentionCard";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { buildSeededChatForWorkflow } from "../../components/copilot-sidebar/workflows";
import { ACCOUNTING_NAV_PAGE_SUBTITLES } from "../../data/accountingNavPagesData";
import { VAT_SCHEME_RECOMMENDATION } from "../../data/vatSchemeData";
import {
  getPriyaFeedMember,
  hasVatAskPriyaResponse,
} from "../../data/vatAskPriyaHandoff";
import "./vat-overview-page.css";

type VatOverviewTab = "current-return" | "schedule" | "scheme" | "payments";

const VAT_OVERVIEW_TABS = [
  { id: "current-return", label: "Current Return", panelId: "vat-panel-current-return" },
  { id: "schedule", label: "Upcoming", panelId: "vat-panel-schedule" },
  { id: "scheme", label: "Scheme", panelId: "vat-panel-scheme" },
  { id: "payments", label: "Payments", panelId: "vat-panel-payments" },
] as const;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

type VatReturnSummary = {
  period: string;
  periodEnd: Date;
  amount: string;
  completion: number;
  showCompletion?: boolean;
  actionVariant?: "primary" | "secondary";
  href?: string;
  submittedDate?: Date;
  paidDate?: Date;
};

const SCHEDULED_RETURNS: readonly VatReturnSummary[] = [
  {
    period: "1 July 2026 to 30 Sept 2026",
    periodEnd: new Date(2026, 8, 30),
    amount: "£9,240.00",
    completion: 38,
  },
  {
    period: "1 Oct 2026 to 31 Dec 2026",
    periodEnd: new Date(2026, 11, 31),
    amount: "£10,780.00",
    completion: 15,
  },
  {
    period: "1 Jan 2027 to 31 Mar 2027",
    periodEnd: new Date(2027, 2, 31),
    amount: "£8,960.00",
    completion: 0,
  },
];

const COMPLETED_RETURNS: readonly VatReturnSummary[] = [
  {
    period: "1 Jan 2026 to 31 Mar 2026",
    periodEnd: new Date(2026, 2, 31),
    amount: "£11,820.00",
    completion: 100,
    submittedDate: new Date(2026, 4, 4),
  },
  {
    period: "1 Oct 2025 to 31 Dec 2025",
    periodEnd: new Date(2025, 11, 31),
    amount: "£13,205.00",
    completion: 100,
    submittedDate: new Date(2026, 1, 3),
    paidDate: new Date(2026, 1, 5),
  },
  {
    period: "1 July 2025 to 30 Sept 2025",
    periodEnd: new Date(2025, 8, 30),
    amount: "£10,960.00",
    completion: 100,
    submittedDate: new Date(2025, 10, 5),
    paidDate: new Date(2025, 10, 6),
  },
  {
    period: "1 Apr 2025 to 30 Jun 2025",
    periodEnd: new Date(2025, 5, 30),
    amount: "£14,375.00",
    completion: 100,
    submittedDate: new Date(2025, 7, 1),
    paidDate: new Date(2025, 7, 4),
  },
  {
    period: "1 Jan 2025 to 31 Mar 2025",
    periodEnd: new Date(2025, 2, 31),
    amount: "£9,845.00",
    completion: 100,
    submittedDate: new Date(2025, 4, 2),
    paidDate: new Date(2025, 4, 6),
  },
  {
    period: "1 Oct 2024 to 31 Dec 2024",
    periodEnd: new Date(2024, 11, 31),
    amount: "£12,610.00",
    completion: 100,
    submittedDate: new Date(2025, 0, 31),
    paidDate: new Date(2025, 1, 4),
  },
];

const PAID_RETURNS: readonly VatPaymentTableItem[] = COMPLETED_RETURNS.flatMap(
  ({ period, periodEnd, amount, submittedDate, paidDate }) =>
    submittedDate && paidDate
      ? [{ period, periodEnd, amount, submittedDate, paidDate }]
      : [],
);

function getSubmissionDueDate(periodEnd: Date) {
  return new Date(periodEnd.getFullYear(), periodEnd.getMonth() + 2, 7);
}

function getDaysUntil(date: Date, today = new Date()) {
  const startOfToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const targetDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

  return Math.ceil((targetDay - startOfToday) / MILLISECONDS_PER_DAY);
}

function getSubmissionTiming(daysUntilDue: number) {
  if (daysUntilDue < 0) {
    const overdueDays = Math.abs(daysUntilDue);
    return `Submission overdue by ${overdueDays} ${overdueDays === 1 ? "day" : "days"}`;
  }

  if (daysUntilDue === 0) {
    return "Submission due today";
  }

  return `Submission due in ${daysUntilDue} ${daysUntilDue === 1 ? "day" : "days"}`;
}

function VatObligationCard({
  period,
  periodEnd,
  amount,
  completion,
  showCompletion = true,
  actionVariant = "secondary",
  href,
  submittedDate,
  paidDate,
}: VatReturnSummary) {
  const navigate = useNavigate();
  const dueDate = getSubmissionDueDate(periodEnd);
  const daysUntilDue = getDaysUntil(dueDate);
  const isSubmitted = submittedDate !== undefined;

  return (
    <article className="vat-obligation-card">
      <div className="vat-obligation-card__summary">
        <div className="vat-obligation-card__return-details">
          <div className="vat-obligation-card__period">
            {href ? (
              <Link to={href} className="vat-obligation-card__title">
                {period}
              </Link>
            ) : (
              <span className="vat-obligation-card__title">{period}</span>
            )}
            {!isSubmitted || showCompletion ? (
              <span className="vat-obligation-card__due-date">
                {isSubmitted
                  ? `Submitted on ${longDateFormatter.format(submittedDate)}`
                  : `Due by ${longDateFormatter.format(dueDate)}`}
              </span>
            ) : null}
          </div>

          <div className="vat-obligation-card__amount-group">
            <span>{isSubmitted ? "VAT declared" : "Estimated VAT to pay"}</span>
            <strong>{amount}</strong>
          </div>
        </div>
      </div>

      <div className="vat-obligation-card__progress-area">
        <div className="vat-obligation-card__completion-copy">
          <strong>
            {paidDate
              ? `Paid to HMRC on ${longDateFormatter.format(paidDate)}`
              : isSubmitted
                ? "Successfully submitted to HMRC"
                : getSubmissionTiming(daysUntilDue)}
          </strong>
          {showCompletion ? (
            <span>{completion}% complete</span>
          ) : submittedDate ? (
            <span>Submitted on {longDateFormatter.format(submittedDate)}</span>
          ) : null}
        </div>

        <ButtonNext
          variantType={actionVariant}
          size="medium"
          onClick={href ? () => navigate(href) : undefined}
        >
          {isSubmitted ? "View VAT" : "Review VAT"}
        </ButtonNext>
      </div>
    </article>
  );
}

export default function VatOverviewPageV3() {
  const [activeTab, setActiveTab] = useState<VatOverviewTab>("current-return");
  const { openChatScenario, openOutstandingVatActionsChat, vatAskPriyaStatus, vatPriorityStage } =
    useAskSageCopilot();
  const priyaMember = getPriyaFeedMember();

  const openVatWorkflow = (
    workflowId: "outstanding-vat-actions" | "vat-scheme-comparison",
    title: string,
  ) => {
    const seededState = buildSeededChatForWorkflow(workflowId);
    if (!seededState) return;

    openChatScenario(
      {
        id: `vat-${workflowId}`,
        title,
        intro: "",
        starterQuestion: "",
        seededState,
      },
      title,
    );
  };

  return (
    <div className="vat-overview-v3">
      <div className="vat-overview-v3__wrapper">
        <Link to="/tax" className="vat-overview-v3__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          Back to Taxes
        </Link>

        <header className="vat-overview-v3__header">
          <div className="vat-overview-v3__heading">
            <h1 className="vat-overview-v3__title">VAT Returns</h1>
            <p className="product-shell-page__subtitle">
              {ACCOUNTING_NAV_PAGE_SUBTITLES["/vat"]}
            </p>
          </div>
        </header>

        {vatPriorityStage !== "complete" ? (
          <div className="vat-overview-v3__priority-tile">
            {vatPriorityStage === "outstanding" ? (
              <VatAttentionCard
                title="2 outstanding VAT actions before submitting"
                subtitle="Copilot found two items that need a decision before this return can be submitted."
                estimate={
                  vatAskPriyaStatus === "awaiting" ||
                  hasVatAskPriyaResponse(vatAskPriyaStatus)
                    ? null
                    : "Estimated time to complete: 5 minutes"
                }
                actionLabel={
                  hasVatAskPriyaResponse(vatAskPriyaStatus) ? "Continue" : "Review"
                }
                status={
                  vatAskPriyaStatus === "awaiting"
                    ? {
                        label: "Awaiting response from Priya",
                        portraitSrc: priyaMember.src ?? "",
                        portraitAlt: priyaMember.name,
                        initials: priyaMember.initials ?? "PS",
                      }
                    : hasVatAskPriyaResponse(vatAskPriyaStatus)
                      ? {
                          label: "Response from Priya",
                          portraitSrc: priyaMember.src ?? "",
                          portraitAlt: priyaMember.name,
                          initials: priyaMember.initials ?? "PS",
                        }
                      : null
                }
                highlightOnArrival
                onAction={() => openOutstandingVatActionsChat()}
              />
            ) : (
              <VatAttentionCard
                title={VAT_SCHEME_RECOMMENDATION.title}
                subtitle={VAT_SCHEME_RECOMMENDATION.subtitle}
                estimate={VAT_SCHEME_RECOMMENDATION.estimate}
                actionLabel={VAT_SCHEME_RECOMMENDATION.actionLabel}
                onAction={() =>
                  openVatWorkflow(
                    "vat-scheme-comparison",
                    VAT_SCHEME_RECOMMENDATION.title,
                  )
                }
              />
            )}
          </div>
        ) : null}

        <div className="vat-overview-v3__tabs">
          <SegmentedPageTabList
            ariaLabel="VAT return sections"
            selectedTabId={activeTab}
            tabs={VAT_OVERVIEW_TABS}
            onTabChange={setActiveTab}
          />
        </div>

        <section
          id="vat-panel-current-return"
          className="vat-overview-v3__panel"
          role="tabpanel"
          aria-labelledby="vat-panel-current-return-tab"
          hidden={activeTab !== "current-return"}
        >
          <div className="vat-overview-v3__tab-content">
            <VatPageV3 embedded />
          </div>
        </section>

        <section
          id="vat-panel-schedule"
          className="vat-overview-v3__panel"
          role="tabpanel"
          aria-labelledby="vat-panel-schedule-tab"
          hidden={activeTab !== "schedule"}
        >
          <div className="vat-overview-v3__tab-content">
            <section
              className="vat-overview-v3__returns"
              aria-label="VAT return schedule for tax year 2026/27"
            >
              <header className="vat-overview-v3__section-header">
                <Typography
                  className="vat-overview-v3__section-title"
                  variant="h2"
                  as="h2"
                  mb={0}
                >
                  Tax year 2026/27
                </Typography>
                <Typography
                  className="vat-overview-v3__section-context"
                  variant="small"
                  as="p"
                  m={0}
                >
                  6 April 2026 to 5 April 2027
                </Typography>
              </header>

              {SCHEDULED_RETURNS.map((vatReturn) => (
                <VatObligationCard key={vatReturn.period} {...vatReturn} />
              ))}
            </section>
          </div>
        </section>

        <section
          id="vat-panel-scheme"
          className="vat-overview-v3__panel"
          role="tabpanel"
          aria-labelledby="vat-panel-scheme-tab"
          hidden={activeTab !== "scheme"}
        >
          <div className="vat-overview-v3__tab-content">
            <div className="vat-page-v3 vat-page-v3--embedded">
              <VatReturnHeader
                headingId="vat-scheme-page-title"
                headingAs="h2"
                showCopilotAction={false}
                title="Current VAT scheme"
                subtitle={null}
              />
              <div className="vat-page-v3__columns vat-page-v3__columns--full-width">
                <section
                  className="vat-page-v3__primary"
                  aria-labelledby="vat-scheme-page-title"
                >
                  <VatSummaryCards
                    idPrefix="vat-scheme-summary"
                    headingAs="h3"
                    variant="scheme"
                  />
                </section>
              </div>
            </div>
          </div>
        </section>

        <section
          id="vat-panel-payments"
          className="vat-overview-v3__panel"
          role="tabpanel"
          aria-labelledby="vat-panel-payments-tab"
          hidden={activeTab !== "payments"}
        >
          <div className="vat-overview-v3__tab-content">
            <section className="vat-overview-v3__returns" aria-label="VAT payments and submitted returns">
              <header className="vat-overview-v3__section-header">
                <Typography
                  className="vat-overview-v3__section-title"
                  variant="h2"
                  as="h2"
                  mb={0}
                >
                  Submitted to HMRC
                </Typography>
              </header>

              {COMPLETED_RETURNS.slice(0, 1).map((vatReturn) => (
                <VatObligationCard
                  key={vatReturn.period}
                  {...vatReturn}
                  showCompletion={false}
                />
              ))}

              <header className="vat-overview-v3__section-header vat-overview-v3__section-header--with-action">
                <Typography
                  className="vat-overview-v3__section-title"
                  variant="h2"
                  as="h2"
                  mb={0}
                >
                  Paid to HMRC
                </Typography>
                <ButtonNext
                  className="vat-overview-v3__section-action"
                  variant="default"
                  variantType="subtle"
                  size="small"
                  type="button"
                  onClick={() => downloadVatPaymentsCsv(PAID_RETURNS)}
                >
                  Export all
                </ButtonNext>
              </header>

              <VatPaymentsTable payments={PAID_RETURNS} />
            </section>
          </div>
        </section>
      </div>
    </div>
  );
}
