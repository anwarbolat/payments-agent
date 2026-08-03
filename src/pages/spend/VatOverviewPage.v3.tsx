import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { TabPanel } from "carbon-react/lib/components/tabs/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconCircleCheckFilled } from "@tabler/icons-react";
import { Link, useNavigate } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import ProductPageTabs from "../../components/product-tabs/ProductPageTabs";
import "./vat-overview-page.css";

type VatOverviewTab = "in-progress" | "completed" | "payments" | "settings";

const EMPTY_TAB_COPY: Record<Exclude<VatOverviewTab, "in-progress" | "completed">, string> = {
  payments: "HMRC payments will appear here.",
  settings: "VAT settings will appear here.",
};

const VAT_OVERVIEW_TABS = [
  { id: "in-progress", label: "In progress", panelId: "vat-panel-in-progress" },
  { id: "completed", label: "Completed", panelId: "vat-panel-completed" },
  { id: "payments", label: "HMRC payments", panelId: "vat-panel-payments" },
  { id: "settings", label: "VAT Settings", panelId: "vat-panel-settings" },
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
  actionVariant?: "primary" | "secondary";
  href?: string;
  submittedDate?: Date;
};

const CURRENT_RETURN: VatReturnSummary = {
  period: "1 Apr 2026 to 30 Jun 2026",
  periodEnd: new Date(2026, 5, 30),
  amount: "£15,470.00",
  completion: 89,
  actionVariant: "primary",
  href: "/spend/vat/2026-q2",
};

const UPCOMING_RETURN: VatReturnSummary = {
  period: "1 July 2026 to 30 Sept 2026",
  periodEnd: new Date(2026, 8, 30),
  amount: "£9,240.00",
  completion: 38,
};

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
  },
  {
    period: "1 July 2025 to 30 Sept 2025",
    periodEnd: new Date(2025, 8, 30),
    amount: "£10,960.00",
    completion: 100,
    submittedDate: new Date(2025, 10, 5),
  },
  {
    period: "1 Apr 2025 to 30 Jun 2025",
    periodEnd: new Date(2025, 5, 30),
    amount: "£14,375.00",
    completion: 100,
    submittedDate: new Date(2025, 7, 1),
  },
  {
    period: "1 Jan 2025 to 31 Mar 2025",
    periodEnd: new Date(2025, 2, 31),
    amount: "£9,845.00",
    completion: 100,
    submittedDate: new Date(2025, 4, 2),
  },
  {
    period: "1 Oct 2024 to 31 Dec 2024",
    periodEnd: new Date(2024, 11, 31),
    amount: "£12,610.00",
    completion: 100,
    submittedDate: new Date(2025, 0, 31),
  },
];

function getSubmissionDueDate(periodEnd: Date) {
  return new Date(periodEnd.getFullYear(), periodEnd.getMonth() + 2, 7);
}

function getDaysUntil(date: Date, today = new Date()) {
  const startOfToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const targetDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

  return Math.ceil((targetDay - startOfToday) / MILLISECONDS_PER_DAY);
}

function getDueHeading(daysUntilDue: number) {
  if (daysUntilDue < 0) {
    const overdueDays = Math.abs(daysUntilDue);
    return `Overdue by ${overdueDays} ${overdueDays === 1 ? "day" : "days"}`;
  }

  if (daysUntilDue === 0) {
    return "Due today";
  }

  return `Due in ${daysUntilDue} ${daysUntilDue === 1 ? "day" : "days"}`;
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
  actionVariant = "secondary",
  href,
  submittedDate,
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
            <span className="vat-obligation-card__due-date">
              {isSubmitted
                ? `Submitted on ${longDateFormatter.format(submittedDate)}`
                : `Due by ${longDateFormatter.format(dueDate)}`}
            </span>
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
            {isSubmitted
              ? "Successfully submitted to HMRC"
              : getSubmissionTiming(daysUntilDue)}
          </strong>
          <span>{completion}% complete</span>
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
  const [activeTab, setActiveTab] = useState<VatOverviewTab>("in-progress");
  const [tabVariant, setTabVariant] = useState<"default" | "underline">("underline");
  const currentReturnDaysUntilDue = getDaysUntil(getSubmissionDueDate(CURRENT_RETURN.periodEnd));
  const alternativeTabVariant = tabVariant === "underline" ? "original Carbon" : "custom";

  return (
    <div className="vat-overview-v3">
      <header className="vat-overview-v3__header">
        <div className="vat-overview-v3__heading">
          <h1 className="vat-overview-v3__title">VAT Returns</h1>
        </div>

        <div className="vat-overview-v3__connection">
          <span className="vat-overview-v3__connection-status">
            <button
              type="button"
              className="vat-overview-v3__tab-variant-toggle"
              aria-label={`Switch to ${alternativeTabVariant} tab bar`}
              title={`Switch to ${alternativeTabVariant} tab bar`}
              onClick={() =>
                setTabVariant((currentVariant) =>
                  currentVariant === "underline" ? "default" : "underline",
                )
              }
            >
              <ShellIcon icon={IconCircleCheckFilled} size={20} />
            </button>
            Connected to HMRC
          </span>
          <button type="button" className="vat-overview-v3__connection-link">
            Manage connection
          </button>
        </div>
      </header>

      <ProductPageTabs
        ariaLabel="VAT return sections"
        selectedTabId={activeTab}
        tabs={VAT_OVERVIEW_TABS}
        onTabChange={setActiveTab}
        variant={tabVariant}
      >
        <TabPanel id="vat-panel-in-progress" tabId="in-progress">
          <section className="vat-overview-v3__returns" aria-label="VAT returns in progress">
            <header className="vat-overview-v3__section-header">
              <Typography
                className="vat-overview-v3__section-title"
                variant="h2"
                as="h2"
                mb={0}
              >
                {getDueHeading(currentReturnDaysUntilDue)}
              </Typography>
            </header>

            <VatObligationCard {...CURRENT_RETURN} />

            <header className="vat-overview-v3__section-header">
              <Typography
                className="vat-overview-v3__section-title"
                variant="h2"
                as="h2"
                mb={0}
              >
                Upcoming
              </Typography>
            </header>

            <VatObligationCard {...UPCOMING_RETURN} />
          </section>
        </TabPanel>

        <TabPanel id="vat-panel-completed" tabId="completed">
          <section className="vat-overview-v3__returns" aria-label="Completed VAT returns">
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

            {COMPLETED_RETURNS.map((vatReturn) => (
              <VatObligationCard key={vatReturn.period} {...vatReturn} />
            ))}
          </section>
        </TabPanel>

        {(["payments", "settings"] as const).map((tabId) => (
          <TabPanel key={tabId} id={`vat-panel-${tabId}`} tabId={tabId}>
            <p className="vat-overview-v3__empty-tab">{EMPTY_TAB_COPY[tabId]}</p>
          </TabPanel>
        ))}
      </ProductPageTabs>
    </div>
  );
}
