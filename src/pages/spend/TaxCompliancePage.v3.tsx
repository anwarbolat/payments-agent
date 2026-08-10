import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import {
  IconCircleCheckFilled,
  IconWallet,
} from "@tabler/icons-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "./tax-compliance-page.css";

const BARCLAYS_LOGO_URL = "/bank-logos/barclays-bank.png";
const STARLING_LOGO_URL = "/bank-logos/starling-bank.png";

type TaxOverviewItem = {
  id: string;
  day: string;
  month: string;
  title: string;
  summary: string;
  supportingText: string;
  actionLabel: string;
  href: string;
  status?: string;
  dueDate?: Date;
  priority?: boolean;
};

type TaxActivityItem = {
  id: string;
  copy: ReactNode;
  timestamp: string;
};

const TAX_OVERVIEW_ITEMS: TaxOverviewItem[] = [
  {
    id: "vat-q2",
    day: "07",
    month: "Aug",
    title: "Q2 VAT return",
    summary: "£15,470 estimated",
    supportingText: "Based on processed sales and expenses",
    actionLabel: "Review return",
    href: "/spend/vat",
    status: "Window open",
    dueDate: new Date(2026, 7, 7),
    priority: true,
  },
  {
    id: "income-tax-q3",
    day: "31",
    month: "Jan",
    title: "Income Tax (MTD ITSA)",
    summary: "£4,120 estimated",
    supportingText: "Projection based on year-to-date income",
    actionLabel: "View update",
    href: "/spend/tax/income-tax",
  },
  {
    id: "cis-october",
    day: "19",
    month: "Oct",
    title: "CIS monthly return",
    summary: "£420 deducted",
    supportingText: "From subcontractor payments",
    actionLabel: "View submission",
    href: "/spend/tax/cis",
  },
];

const TAX_ACTIVITY_ITEMS: TaxActivityItem[] = [
  {
    id: "cis-credit",
    copy: (
      <>
        Logged <strong>£420 CIS</strong> as tax already paid — it will reduce your
        Income Tax bill
      </>
    ),
    timestamp: "2 hours ago",
  },
  {
    id: "reverse-charge",
    copy: (
      <>
        Matched <strong>3 overseas purchases</strong> to reverse-charge treatment
      </>
    ),
    timestamp: "Yesterday",
  },
  {
    id: "vat-update",
    copy: (
      <>
        Updated <strong>VAT return</strong> with the latest bank transactions
      </>
    ),
    timestamp: "2 days ago",
  },
  {
    id: "payment-reconciled",
    copy: (
      <>
        Reconciled <strong>£4,800 payment</strong> to Hartley Events invoice
      </>
    ),
    timestamp: "3 days ago",
  },
];

function TaxOverviewRow({ item }: { item: TaxOverviewItem }) {
  const navigate = useNavigate();

  return (
    <li>
      <article
        className={`tax-overview-row${item.priority ? " tax-overview-row--priority" : ""}`}
        aria-labelledby={`tax-overview-${item.id}`}
      >
        <time className="tax-overview-row__date" dateTime={item.dueDate?.toISOString()}>
          <strong>{item.day}</strong>
          <span>{item.month}</span>
        </time>

        <div className="tax-overview-row__content">
          <div className="tax-overview-row__title-line">
            <h3 id={`tax-overview-${item.id}`}>{item.title}</h3>
            {item.status ? (
              <Pill
                pillRole="status"
                size="S"
                colorVariant="positive"
                borderColor="var(--colorsUtilityMajor075)"
                data-role="tax-overview-window-status"
              >
                {item.status}
              </Pill>
            ) : null}
          </div>
          <p className="tax-overview-row__summary">{item.summary}</p>
          <p className="tax-overview-row__supporting-text">{item.supportingText}</p>
        </div>

        <div className="tax-overview-row__action">
          {item.priority ? (
            <ButtonNext
              variantType="secondary"
              size="medium"
              onClick={() => navigate(item.href)}
            >
              {item.actionLabel}
            </ButtonNext>
          ) : (
            <Link className="tax-overview-row__link" to={item.href}>
              {item.actionLabel}
            </Link>
          )}
        </div>
      </article>
    </li>
  );
}

export default function TaxCompliancePageV3() {
  const [reserveRefreshState, setReserveRefreshState] = useState<
    "idle" | "refreshing" | "complete"
  >("idle");

  useEffect(() => {
    if (reserveRefreshState === "idle") {
      return undefined;
    }

    const timeoutId = window.setTimeout(
      () => {
        setReserveRefreshState((currentState) =>
          currentState === "refreshing" ? "complete" : "idle",
        );
      },
      reserveRefreshState === "refreshing" ? 900 : 1200,
    );

    return () => window.clearTimeout(timeoutId);
  }, [reserveRefreshState]);

  const refreshButtonLabel = reserveRefreshState === "refreshing"
    ? "Refreshing…"
    : "Refresh";

  return (
    <div className="tax-compliance-v3">
      <header className="tax-compliance-v3__header">
        <div className="tax-compliance-v3__heading">
          <h1 className="tax-compliance-v3__title">Tax</h1>
          <div className="tax-compliance-v3__intro">
            <span>Keep track of upcoming deadlines and see what&apos;s already been handled.</span>
            <a
              href="https://www.gov.uk/government/collections/making-tax-digital"
              target="_blank"
              rel="noreferrer"
            >
              Learn about Making Tax Digital
              <span className="tax-compliance-v3__sr-only"> (opens in a new tab)</span>
            </a>
          </div>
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

      <main className="tax-compliance-v3__content">
        <div className="tax-compliance-v3__summary-grid">
          <section className="tax-overview" aria-labelledby="tax-overview-title">
            <header className="tax-overview__header">
              <h2 id="tax-overview-title">Next up</h2>
            </header>

            <ol className="tax-overview__list">
              {TAX_OVERVIEW_ITEMS.map((item) => (
                <TaxOverviewRow key={item.id} item={item} />
              ))}
            </ol>
          </section>

          <section className="tax-reserve" aria-labelledby="tax-reserve-title">
            <header className="tax-reserve__header">
              <h2 id="tax-reserve-title">Set aside for tax</h2>
            </header>

            <div
              className={`tax-reserve-card tax-reserve-card--${reserveRefreshState}`}
              aria-busy={reserveRefreshState === "refreshing"}
            >
              <span className="tax-reserve-card__icon" aria-hidden="true">
                <ShellIcon icon={IconWallet} size={36} />
              </span>

              <div className="tax-reserve-card__content">
                <div className="tax-reserve-card__allocation">
                  <strong>£15,470</strong>
                  <span>VAT</span>
                </div>
                <div className="tax-reserve-card__allocation">
                  <strong>£4,120</strong>
                  <span>Income tax</span>
                </div>
              </div>

              <div className="tax-reserve-card__total">
                <p><strong>£19,590</strong> <span>reserved</span></p>
                <button
                  type="button"
                  className="tax-reserve-card__refresh"
                  data-state={reserveRefreshState}
                  disabled={reserveRefreshState !== "idle"}
                  onClick={() => setReserveRefreshState("refreshing")}
                >
                  {refreshButtonLabel}
                </button>
              </div>

              <div
                className="tax-reserve-card__accounts"
                aria-label="Reserved across 2 business accounts"
              >
                <span className="tax-reserve-card__account-icons" aria-hidden="true">
                  <span className="tax-reserve-card__account-icon">
                    <img
                      className="tax-reserve-card__account-logo tax-reserve-card__account-logo--fill"
                      src={BARCLAYS_LOGO_URL}
                      alt=""
                    />
                  </span>
                  <span className="tax-reserve-card__account-icon">
                    <img
                      className="tax-reserve-card__account-logo tax-reserve-card__account-logo--fill"
                      src={STARLING_LOGO_URL}
                      alt=""
                    />
                  </span>
                </span>
                <div className="tax-reserve-card__account-details">
                  <strong>2 accounts</strong>
                  <span className="tax-reserve-card__updated">
                    {reserveRefreshState === "refreshing" ? "Updating…" : "Updated: Just now"}
                  </span>
                </div>
                <ButtonNext variantType="tertiary" size="small">
                  Manage
                </ButtonNext>
              </div>
              <span className="tax-compliance-v3__sr-only" role="status" aria-live="polite">
                {reserveRefreshState === "refreshing"
                  ? "Refreshing tax reserve."
                  : reserveRefreshState === "complete"
                    ? "Tax reserve updated just now."
                    : ""}
              </span>
            </div>
          </section>
        </div>

        <section
          className="tax-agent-activity tax-agent-activity--uncontained"
          aria-labelledby="tax-agent-activity-title"
        >
          <header className="tax-agent-activity__header">
            <h2 id="tax-agent-activity-title">
              What I&apos;ve handled for you
            </h2>
            <button type="button" className="tax-agent-activity__manage">
              Manage
            </button>
          </header>

          <ol className="tax-agent-activity__list">
            {TAX_ACTIVITY_ITEMS.map((item) => (
              <li key={item.id}>
                <p>{item.copy}</p>
                <time>{item.timestamp}</time>
              </li>
            ))}
          </ol>

          <button type="button" className="tax-agent-activity__see-all">
            See all
          </button>
        </section>
      </main>
    </div>
  );
}
