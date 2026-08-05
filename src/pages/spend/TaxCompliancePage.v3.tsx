import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconCircleCheckFilled } from "@tabler/icons-react";
import { Link, useNavigate } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "./tax-compliance-page.css";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

type TaxComplianceReturnSummary = {
  period: string;
  periodEnd: Date;
  amount: string;
  completion: number;
  actionVariant?: "primary" | "secondary";
  href?: string;
  submittedDate?: Date;
};

const CURRENT_RETURN: TaxComplianceReturnSummary = {
  period: "1 Apr 2026 to 30 Jun 2026",
  periodEnd: new Date(2026, 5, 30),
  amount: "£15,470.00",
  completion: 89,
  actionVariant: "primary",
  href: "/spend/vat",
};

const UPCOMING_RETURN: TaxComplianceReturnSummary = {
  period: "1 July 2026 to 30 Sept 2026",
  periodEnd: new Date(2026, 8, 30),
  amount: "£9,240.00",
  completion: 38,
  href: "/spend/vat",
};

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

function TaxComplianceCard({
  period,
  periodEnd,
  amount,
  completion,
  actionVariant = "secondary",
  href,
  submittedDate,
}: TaxComplianceReturnSummary) {
  const navigate = useNavigate();
  const dueDate = getSubmissionDueDate(periodEnd);
  const daysUntilDue = getDaysUntil(dueDate);
  const isSubmitted = submittedDate !== undefined;

  return (
    <article className="tax-compliance-card">
      <div className="tax-compliance-card__summary">
        <div className="tax-compliance-card__return-details">
          <div className="tax-compliance-card__period">
            {href ? (
              <Link to={href} className="tax-compliance-card__title">
                {period}
              </Link>
            ) : (
              <span className="tax-compliance-card__title">{period}</span>
            )}
            <span className="tax-compliance-card__due-date">
              {isSubmitted
                ? `Submitted on ${longDateFormatter.format(submittedDate)}`
                : `Due by ${longDateFormatter.format(dueDate)}`}
            </span>
          </div>

          <div className="tax-compliance-card__amount-group">
            <span>{isSubmitted ? "VAT declared" : "Estimated VAT to pay"}</span>
            <strong>{amount}</strong>
          </div>
        </div>
      </div>

      <div className="tax-compliance-card__progress-area">
        <div className="tax-compliance-card__completion-copy">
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

export default function TaxCompliancePageV3() {
  return (
    <div className="tax-compliance-v3">
      <header className="tax-compliance-v3__header">
        <div className="tax-compliance-v3__heading">
          <h1 className="tax-compliance-v3__title">Tax &amp; Compliance</h1>
        </div>

        <div className="tax-compliance-v3__connection">
          <span className="tax-compliance-v3__connection-status">
            <ShellIcon icon={IconCircleCheckFilled} size={20} />
            Connected to HMRC
          </span>
          <button type="button" className="tax-compliance-v3__connection-link">
            Manage connection
          </button>
        </div>
      </header>

      <section className="tax-compliance-v3__returns" aria-label="Tax and compliance overview">
        <header className="tax-compliance-v3__section-header">
          <Typography
            className="tax-compliance-v3__section-title"
            variant="h2"
            as="h2"
            mb={0}
          >
            VAT
          </Typography>
        </header>

        <TaxComplianceCard {...CURRENT_RETURN} />

        <header className="tax-compliance-v3__section-header">
          <Typography
            className="tax-compliance-v3__section-title"
            variant="h2"
            as="h2"
            mb={0}
          >
            Upcoming
          </Typography>
        </header>

        <TaxComplianceCard {...UPCOMING_RETURN} />
      </section>
    </div>
  );
}
