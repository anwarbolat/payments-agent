import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST,
  BUSINESS_SNAPSHOT_CASH_FORECAST,
  BUSINESS_SNAPSHOT_MONEY_IN,
  BUSINESS_SNAPSHOT_MONEY_OUT,
  BUSINESS_SNAPSHOT_RECENT_PAYMENTS,
  type BusinessSnapshotAccountWatch,
  type BusinessSnapshotInvoicePayment,
} from "../../data/businessSnapshotData";
import BusinessSnapshotChartSkeleton from "./BusinessSnapshotChartSkeleton";
import BusinessSnapshotCustomizeDialog from "./BusinessSnapshotCustomizeDialog";
import BusinessSnapshotDashboardWidget, {
  type BusinessSnapshotWidgetColumn,
} from "./BusinessSnapshotDashboardWidget";
import BusinessSnapshotSectionHeader from "./BusinessSnapshotSectionHeader";
import { useBusinessSnapshotVisibility } from "../../hooks/useBusinessSnapshotVisibility";
import "./business-snapshot.css";

const CashForecastChart = lazy(() => import("./CashForecastChart"));
const MoneyInChart = lazy(() => import("./MoneyInChart"));
const MoneyOutChart = lazy(() => import("./MoneyOutChart"));

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatCurrencyWhole(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatTableAmount(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

const RECENT_PAYMENT_COLUMNS: BusinessSnapshotWidgetColumn<BusinessSnapshotInvoicePayment>[] = [
  {
    id: "number",
    header: "Invoice #",
    cell: (payment) => (
      <Link to={payment.href} className="business-snapshot-panel__widget-link">
        {payment.number}
      </Link>
    ),
  },
  {
    id: "contact",
    header: "Contact",
    cell: (payment) => payment.contact,
  },
  {
    id: "date-received",
    header: "Date received",
    align: "right",
    cell: (payment) => payment.dateReceived,
  },
  {
    id: "amount",
    header: "Amount",
    align: "right",
    cell: (payment) => formatTableAmount(payment.amount),
  },
];

const ACCOUNTS_WATCHLIST_COLUMNS: BusinessSnapshotWidgetColumn<BusinessSnapshotAccountWatch>[] = [
  {
    id: "code",
    header: "Code",
    cell: (account) => account.code,
  },
  {
    id: "account",
    header: "Account",
    cell: (account) => account.account,
  },
  {
    id: "this-month",
    header: "This month",
    align: "right",
    cell: (account) => (
      <Link to={account.href} className="business-snapshot-panel__widget-value-link">
        {formatTableAmount(account.thisMonth)}
      </Link>
    ),
  },
  {
    id: "ytd",
    header: "YTD",
    align: "right",
    cell: (account) => (
      <Link to={account.href} className="business-snapshot-panel__widget-value-link">
        {formatTableAmount(account.ytd)}
      </Link>
    ),
  },
];

export default function BusinessSnapshotPanel() {
  const [payrollDriver, supplierDriver] = BUSINESS_SNAPSHOT_CASH_FORECAST.drivers;
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const { visibility } = useBusinessSnapshotVisibility();
  const showMoneyFlow = visibility["money-in"] || visibility["money-out"];
  const showWidgets =
    visibility["recent-payments"] || visibility["accounts-watchlist"];

  return (
    <section
      className="agent-hub-activity-panel business-snapshot-panel"
      aria-labelledby="business-snapshot-title"
    >
      <Typography
        id="business-snapshot-title"
        className="agent-hub-activity-panel__heading business-snapshot-panel__title"
        variant="strong"
        as="h2"
        mb={0}
      >
        Business snapshot
      </Typography>

      <div className="business-snapshot-panel__content">
        {visibility["cash-forecast"] ? (
        <section
          className="business-snapshot-panel__section"
          aria-labelledby="business-snapshot-cash-title"
        >
          <BusinessSnapshotSectionHeader
            id="business-snapshot-cash-title"
            title="Cash now and forecast"
            menuActionLabel="See cash drivers and options"
            menuActionHref={BUSINESS_SNAPSHOT_CASH_FORECAST.driversHref}
          />

          <dl className="business-snapshot-panel__metrics">
            <div className="business-snapshot-panel__metric">
              <dt>Current balance</dt>
              <dd>{formatCurrency(BUSINESS_SNAPSHOT_CASH_FORECAST.currentBalance)}</dd>
            </div>
            <div className="business-snapshot-panel__metric">
              <dt>90-day outlook</dt>
              <dd>{formatCurrency(BUSINESS_SNAPSHOT_CASH_FORECAST.outlookBalance)}</dd>
            </div>
            <div className="business-snapshot-panel__metric">
              <dt>Forecast low</dt>
              <dd>{formatCurrency(BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.amount)}</dd>
              <span>{BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.date}</span>
            </div>
          </dl>

          <Suspense
            fallback={(
              <BusinessSnapshotChartSkeleton
                chartName="cash forecast chart"
                variant="forecast"
              />
            )}
          >
            <CashForecastChart
              currentBalance={BUSINESS_SNAPSHOT_CASH_FORECAST.currentBalance}
              lowPointAmount={BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.amount}
              outlookBalance={BUSINESS_SNAPSHOT_CASH_FORECAST.outlookBalance}
              safetyBuffer={BUSINESS_SNAPSHOT_CASH_FORECAST.safetyBuffer}
              series={BUSINESS_SNAPSHOT_CASH_FORECAST.series}
            />
          </Suspense>

          <p className="business-snapshot-panel__driver-note">
            Main drivers: {payrollDriver.label} {formatCurrency(payrollDriver.amount)} and{" "}
            {supplierDriver.label} {formatCurrency(supplierDriver.amount)}.{" "}
            <Link
              to={BUSINESS_SNAPSHOT_CASH_FORECAST.driversHref}
              className="business-snapshot-panel__action-link"
            >
              See cash drivers and options
            </Link>
          </p>
        </section>
        ) : null}

        {showMoneyFlow ? (
        <div
          className={[
            "business-snapshot-panel__money-flow",
            visibility["money-in"] !== visibility["money-out"]
              ? "business-snapshot-panel__money-flow--single"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {visibility["money-in"] ? (
          <section
            className="business-snapshot-panel__section"
            aria-labelledby="business-snapshot-money-in-title"
          >
            <BusinessSnapshotSectionHeader
              id="business-snapshot-money-in-title"
              title="Money in"
              menuActionLabel="View receivables"
              menuActionHref="/invoices"
            />

            <dl className="business-snapshot-panel__summary">
              <div className="business-snapshot-panel__summary-metric">
                <dt>Total receivables</dt>
                <dd>{formatCurrency(BUSINESS_SNAPSHOT_MONEY_IN.totalReceivables)}</dd>
                <span>
                  {formatCurrency(BUSINESS_SNAPSHOT_MONEY_IN.expectedNext30Days)} expected in the
                  next 30 days
                </span>
              </div>
            </dl>

            <Suspense
              fallback={(
                <BusinessSnapshotChartSkeleton
                  chartName="money in chart"
                  variant="money-in"
                />
              )}
            >
              <MoneyInChart ageing={BUSINESS_SNAPSHOT_MONEY_IN.ageing} />
            </Suspense>

            <div className="business-snapshot-panel__footer">
              <Typography
                className="business-snapshot-panel__footer-title"
                variant="strong"
                as="p"
                mb={0}
              >
                Top debtors
              </Typography>
              <ul className="business-snapshot-panel__debtor-list">
                {BUSINESS_SNAPSHOT_MONEY_IN.topDebtors.map((debtor) => (
                  <li key={debtor.id}>
                    <Link to={debtor.href} className="business-snapshot-panel__debtor-link">
                      {debtor.name}
                    </Link>
                    <span>{formatCurrency(debtor.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          ) : null}

          {visibility["money-out"] ? (
          <section
            className="business-snapshot-panel__section"
            aria-labelledby="business-snapshot-money-out-title"
          >
            <BusinessSnapshotSectionHeader
              id="business-snapshot-money-out-title"
              title="Money out"
              menuActionLabel="Review and schedule payments"
              menuActionHref={BUSINESS_SNAPSHOT_MONEY_OUT.reviewHref}
            />

            <dl className="business-snapshot-panel__summary">
              <div className="business-snapshot-panel__summary-metric">
                <dt>Bills due in 30 days</dt>
                <dd>{formatCurrency(BUSINESS_SNAPSHOT_MONEY_OUT.dueIn30Days)}</dd>
                <span>
                  Next: {formatCurrencyWhole(BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.amount)}{" "}
                  {BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.label} ·{" "}
                  {BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.dateLabel}
                </span>
              </div>
            </dl>

            <Suspense
              fallback={(
                <BusinessSnapshotChartSkeleton
                  chartName="money out chart"
                  variant="money-out"
                />
              )}
            >
              <MoneyOutChart dueBuckets={BUSINESS_SNAPSHOT_MONEY_OUT.dueBuckets} />
            </Suspense>

            <div className="business-snapshot-panel__footer">
              <Link
                to={BUSINESS_SNAPSHOT_MONEY_OUT.reviewHref}
                className="business-snapshot-panel__action-link"
              >
                Review and schedule payments
              </Link>
            </div>
          </section>
          ) : null}
        </div>
        ) : null}

        {showWidgets ? (
        <div className="business-snapshot-panel__widgets">
          {visibility["recent-payments"] ? (
          <BusinessSnapshotDashboardWidget
            title="Recent invoice payments"
            columns={RECENT_PAYMENT_COLUMNS}
            rows={BUSINESS_SNAPSHOT_RECENT_PAYMENTS.payments}
            rowKey={(payment) => payment.id}
            menuActionLabel="View paid invoices"
            menuActionHref={BUSINESS_SNAPSHOT_RECENT_PAYMENTS.viewAllHref}
          />
          ) : null}

          {visibility["accounts-watchlist"] ? (
          <BusinessSnapshotDashboardWidget
            title="Chart of accounts watchlist"
            columns={ACCOUNTS_WATCHLIST_COLUMNS}
            rows={BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST.accounts}
            rowKey={(account) => account.id}
            menuActionLabel="Go to full chart of accounts"
            menuActionHref={BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST.viewAllHref}
          />
          ) : null}
        </div>
        ) : null}
      </div>

      <div className="business-snapshot-panel__customize">
        <ButtonNext
          variantType="subtle"
          size="medium"
          onClick={() => setCustomizeOpen(true)}
        >
          Customise snapshot
        </ButtonNext>
      </div>

      {customizeOpen ? (
        <BusinessSnapshotCustomizeDialog onClose={() => setCustomizeOpen(false)} />
      ) : null}
    </section>
  );
}
