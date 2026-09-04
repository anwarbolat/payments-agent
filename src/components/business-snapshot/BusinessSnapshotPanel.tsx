import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import {
  BUSINESS_SNAPSHOT_CASH_FORECAST,
  BUSINESS_SNAPSHOT_MONEY_IN,
  BUSINESS_SNAPSHOT_MONEY_OUT,
} from "../../data/businessSnapshotData";
import BusinessSnapshotChartSkeleton from "./BusinessSnapshotChartSkeleton";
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

export default function BusinessSnapshotPanel() {
  const [payrollDriver, supplierDriver] = BUSINESS_SNAPSHOT_CASH_FORECAST.drivers;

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
        <section
          className="business-snapshot-panel__section"
          aria-labelledby="business-snapshot-cash-title"
        >
          <Typography
            id="business-snapshot-cash-title"
            className="business-snapshot-panel__section-title"
            variant="h3"
            as="h3"
            mb={0}
          >
            Cash now and forecast
          </Typography>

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

        <div className="business-snapshot-panel__money-flow">
          <section
            className="business-snapshot-panel__section"
            aria-labelledby="business-snapshot-money-in-title"
          >
            <Typography
              id="business-snapshot-money-in-title"
              className="business-snapshot-panel__section-title"
              variant="h3"
              as="h3"
              mb={0}
            >
              Money in
            </Typography>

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

          <section
            className="business-snapshot-panel__section"
            aria-labelledby="business-snapshot-money-out-title"
          >
            <Typography
              id="business-snapshot-money-out-title"
              className="business-snapshot-panel__section-title"
              variant="h3"
              as="h3"
              mb={0}
            >
              Money out
            </Typography>

            <dl className="business-snapshot-panel__summary">
              <div className="business-snapshot-panel__summary-metric">
                <dt>Bills and scheduled payments due in 30 days</dt>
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
        </div>
      </div>
    </section>
  );
}
