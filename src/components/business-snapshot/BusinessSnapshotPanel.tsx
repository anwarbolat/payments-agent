import { lazy, Suspense, useCallback, useMemo, useState, Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import FeedCustomizeChrome from "../business-feed/FeedCustomizeChrome";
import BusinessSnapshotCustomizeDialog from "./BusinessSnapshotCustomizeDialog";
import {
  BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST,
  BUSINESS_SNAPSHOT_CASH_FORECAST,
  BUSINESS_SNAPSHOT_CASH_IN_OUT,
  BUSINESS_SNAPSHOT_MONEY_IN,
  BUSINESS_SNAPSHOT_MONEY_OUT,
  BUSINESS_SNAPSHOT_RECENT_PAYMENTS,
  type BusinessSnapshotAccountWatch,
  type BusinessSnapshotInvoicePayment,
} from "../../data/businessSnapshotData";
import {
  BUSINESS_SNAPSHOT_SECTIONS,
  type BusinessSnapshotSectionId,
} from "../../data/businessSnapshotSections";
import {
  BUSINESS_FEED_V2_SNAPSHOT_SECTION_LEAD,
  BUSINESS_FEED_V2_SNAPSHOT_SECTION_TITLE,
} from "../../data/businessFeedV2Layout";
import BusinessSnapshotChartSkeleton from "./BusinessSnapshotChartSkeleton";
import BusinessSnapshotDashboardWidget, {
  type BusinessSnapshotWidgetColumn,
} from "./BusinessSnapshotDashboardWidget";
import BusinessSnapshotSectionHeader from "./BusinessSnapshotSectionHeader";
import { useBusinessSnapshotLayout } from "../../hooks/useBusinessSnapshotLayout";
import {
  formatCurrencyForPrivacy,
  formatTableAmountForPrivacy,
} from "../../utils/feedPrivacyMode";
import "./business-snapshot.css";

const CashForecastChart = lazy(() => import("./CashForecastChart"));
const MoneyInChart = lazy(() => import("./MoneyInChart"));
const MoneyOutChart = lazy(() => import("./MoneyOutChart"));
const CashInOutChart = lazy(() => import("./CashInOutChart"));

const SNAPSHOT_DRAG_GROUP = "business-snapshot-tile";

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

function buildRecentPaymentColumns(
  hideMoneyValues: boolean,
): BusinessSnapshotWidgetColumn<BusinessSnapshotInvoicePayment>[] {
  return [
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
      cell: (payment) =>
        formatTableAmountForPrivacy(payment.amount, hideMoneyValues, formatTableAmount),
    },
  ];
}

function buildAccountsWatchlistColumns(
  hideMoneyValues: boolean,
): BusinessSnapshotWidgetColumn<BusinessSnapshotAccountWatch>[] {
  return [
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
          {formatTableAmountForPrivacy(account.thisMonth, hideMoneyValues, formatTableAmount)}
        </Link>
      ),
    },
    {
      id: "ytd",
      header: "YTD",
      align: "right",
      cell: (account) => (
        <Link to={account.href} className="business-snapshot-panel__widget-value-link">
          {formatTableAmountForPrivacy(account.ytd, hideMoneyValues, formatTableAmount)}
        </Link>
      ),
    },
  ];
}

function sectionLabel(sectionId: BusinessSnapshotSectionId): string {
  return BUSINESS_SNAPSHOT_SECTIONS.find((section) => section.id === sectionId)?.label ?? sectionId;
}

function isWidgetSection(sectionId: BusinessSnapshotSectionId): boolean {
  return sectionId === "recent-payments" || sectionId === "accounts-watchlist";
}

type BusinessSnapshotPanelProps = {
  hideMoneyValues?: boolean;
  /** Feed v2 — flat ordered grid tiles with on-screen customise support. */
  layoutVariant?: "default" | "feed-v1" | "feed-v2";
  customizeMode?: boolean;
};

export default function BusinessSnapshotPanel({
  hideMoneyValues = false,
  layoutVariant = "default",
  customizeMode = false,
}: BusinessSnapshotPanelProps) {
  const [payrollDriver, supplierDriver] = BUSINESS_SNAPSHOT_CASH_FORECAST.drivers;
  const { visibility, order, setSectionVisible, reorderSections, visibleCount } =
    useBusinessSnapshotLayout();
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<BusinessSnapshotSectionId | null>(null);
  const [dragOverId, setDragOverId] = useState<BusinessSnapshotSectionId | null>(null);
  const showDialogCustomize = layoutVariant !== "feed-v2";

  const recentPaymentColumns = useMemo(
    () => buildRecentPaymentColumns(hideMoneyValues),
    [hideMoneyValues],
  );

  const accountsWatchlistColumns = useMemo(
    () => buildAccountsWatchlistColumns(hideMoneyValues),
    [hideMoneyValues],
  );

  const displayCurrency = (amount: number) =>
    formatCurrencyForPrivacy(amount, hideMoneyValues, formatCurrency);

  const displayCurrencyWhole = (amount: number) =>
    formatCurrencyForPrivacy(amount, hideMoneyValues, formatCurrencyWhole);

  const chartPrivacyClass = hideMoneyValues
    ? " business-snapshot-panel__chart-wrap--privacy"
    : "";

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
    setDragOverId(null);
  }, []);

  const handleDrop = useCallback(
    (toId: BusinessSnapshotSectionId) => {
      if (!draggingId || draggingId === toId) {
        handleDragEnd();
        return;
      }
      reorderSections(draggingId, toId);
      handleDragEnd();
    },
    [draggingId, handleDragEnd, reorderSections],
  );

  const renderCashForecast = () => (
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
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_CASH_FORECAST.currentBalance)}</dd>
        </div>
        <div className="business-snapshot-panel__metric">
          <dt>90-day outlook</dt>
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_CASH_FORECAST.outlookBalance)}</dd>
        </div>
        <div className="business-snapshot-panel__metric">
          <dt>Forecast low</dt>
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.amount)}</dd>
          <span>{BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.date}</span>
        </div>
      </dl>
      <div
        className={`business-snapshot-panel__chart-wrap business-snapshot-panel__chart-wrap--forecast${chartPrivacyClass}`}
      >
        <Suspense
          fallback={(
            <BusinessSnapshotChartSkeleton chartName="cash forecast chart" variant="forecast" />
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
      </div>
      <p className="business-snapshot-panel__driver-note">
        Main drivers: {payrollDriver.label} {displayCurrency(payrollDriver.amount)} and{" "}
        {supplierDriver.label} {displayCurrency(supplierDriver.amount)}.{" "}
        <Link
          to={BUSINESS_SNAPSHOT_CASH_FORECAST.driversHref}
          className="business-snapshot-panel__action-link"
        >
          See cash drivers and options
        </Link>
      </p>
    </section>
  );

  const renderCashInOut = () => (
    <section
      className="business-snapshot-panel__section"
      aria-labelledby="business-snapshot-cash-in-out-title"
    >
      <BusinessSnapshotSectionHeader
        id="business-snapshot-cash-in-out-title"
        title={BUSINESS_SNAPSHOT_CASH_IN_OUT.title}
        menuActionLabel="Go to Bank Summary report"
        menuActionHref={BUSINESS_SNAPSHOT_CASH_IN_OUT.reportHref}
      />
      <dl className="business-snapshot-panel__cash-summary">
        <div className="business-snapshot-panel__cash-summary-metric">
          <dt>Cash in</dt>
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_CASH_IN_OUT.cashInTotal)}</dd>
        </div>
        <div className="business-snapshot-panel__cash-summary-metric">
          <dt>Cash out</dt>
          <dd>{displayCurrency(-BUSINESS_SNAPSHOT_CASH_IN_OUT.cashOutTotal)}</dd>
        </div>
        <div className="business-snapshot-panel__cash-summary-metric">
          <dt>Difference</dt>
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_CASH_IN_OUT.difference)}</dd>
        </div>
      </dl>
      <div
        className={`business-snapshot-panel__chart-wrap business-snapshot-panel__chart-wrap--cash-in-out${chartPrivacyClass}`}
      >
        <Suspense
          fallback={
            <BusinessSnapshotChartSkeleton chartName="cash in and out chart" variant="cash-in-out" />
          }
        >
          <CashInOutChart months={BUSINESS_SNAPSHOT_CASH_IN_OUT.months} />
        </Suspense>
      </div>
      {layoutVariant === "default" ? (
        <div className="business-snapshot-panel__footer">
          <Link
            to={BUSINESS_SNAPSHOT_CASH_IN_OUT.reportHref}
            className="business-snapshot-panel__report-link"
          >
            Go to Bank Summary report
          </Link>
        </div>
      ) : null}
    </section>
  );

  const renderMoneyIn = () => (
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
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_MONEY_IN.totalReceivables)}</dd>
          <span>
            {displayCurrency(BUSINESS_SNAPSHOT_MONEY_IN.expectedNext30Days)} expected in the next
            30 days
          </span>
        </div>
      </dl>
      <div
        className={`business-snapshot-panel__chart-wrap business-snapshot-panel__chart-wrap--money-in${chartPrivacyClass}`}
      >
        <Suspense
          fallback={<BusinessSnapshotChartSkeleton chartName="money in chart" variant="money-in" />}
        >
          <MoneyInChart ageing={BUSINESS_SNAPSHOT_MONEY_IN.ageing} />
        </Suspense>
      </div>
      <div className="business-snapshot-panel__footer">
        <Typography className="business-snapshot-panel__footer-title" variant="strong" as="p" mb={0}>
          Top debtors
        </Typography>
        <ul className="business-snapshot-panel__debtor-list">
          {BUSINESS_SNAPSHOT_MONEY_IN.topDebtors.map((debtor) => (
            <li key={debtor.id}>
              <Link to={debtor.href} className="business-snapshot-panel__debtor-link">
                {debtor.name}
              </Link>
              <span>{displayCurrency(debtor.amount)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );

  const renderMoneyOut = () => (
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
          <dd>{displayCurrency(BUSINESS_SNAPSHOT_MONEY_OUT.dueIn30Days)}</dd>
          <span>
            Next: {displayCurrencyWhole(BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.amount)}{" "}
            {BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.label} ·{" "}
            {BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.dateLabel}
          </span>
        </div>
      </dl>
      <div
        className={`business-snapshot-panel__chart-wrap business-snapshot-panel__chart-wrap--money-out${chartPrivacyClass}`}
      >
        <Suspense
          fallback={
            <BusinessSnapshotChartSkeleton chartName="money out chart" variant="money-out" />
          }
        >
          <MoneyOutChart dueBuckets={BUSINESS_SNAPSHOT_MONEY_OUT.dueBuckets} />
        </Suspense>
      </div>
      <div className="business-snapshot-panel__footer">
        <Link
          to={BUSINESS_SNAPSHOT_MONEY_OUT.reviewHref}
          className="business-snapshot-panel__action-link"
        >
          Review and schedule payments
        </Link>
      </div>
    </section>
  );

  const sectionContent: Record<BusinessSnapshotSectionId, ReactNode> = {
    "cash-forecast": renderCashForecast(),
    "cash-in-out": renderCashInOut(),
    "money-in": renderMoneyIn(),
    "money-out": renderMoneyOut(),
    "recent-payments": (
      <BusinessSnapshotDashboardWidget
        title="Recent invoice payments"
        columns={recentPaymentColumns}
        rows={BUSINESS_SNAPSHOT_RECENT_PAYMENTS.payments}
        rowKey={(payment) => payment.id}
        menuActionLabel="View paid invoices"
        menuActionHref={BUSINESS_SNAPSHOT_RECENT_PAYMENTS.viewAllHref}
      />
    ),
    "accounts-watchlist": (
      <BusinessSnapshotDashboardWidget
        title="Chart of accounts watchlist"
        columns={accountsWatchlistColumns}
        rows={BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST.accounts}
        rowKey={(account) => account.id}
        menuActionLabel="Go to full chart of accounts"
        menuActionHref={BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST.viewAllHref}
      />
    ),
  };

  const visibleOrderedSections = useMemo(
    () => order.filter((sectionId) => visibility[sectionId]),
    [order, visibility],
  );

  const renderFeedV2Tiles = () =>
    visibleOrderedSections.map((sectionId) => {
      const content = sectionContent[sectionId];

      if (!customizeMode) {
        return <Fragment key={sectionId}>{content}</Fragment>;
      }

      const tileClass = [
        "business-snapshot-panel__customize-tile",
        sectionId === "cash-in-out"
          ? "business-snapshot-panel__customize-tile--span-full"
          : sectionId === "cash-forecast" || isWidgetSection(sectionId)
            ? "business-snapshot-panel__customize-tile--span-2"
            : "",
      ]
        .filter(Boolean)
        .join(" ");

      return (
        <FeedCustomizeChrome
          key={sectionId}
          active
          label={sectionLabel(sectionId)}
          itemId={sectionId}
          dragGroup={SNAPSHOT_DRAG_GROUP}
          draggingId={draggingId}
          dragOverId={dragOverId}
          onDragStart={(itemId) => setDraggingId(itemId as BusinessSnapshotSectionId)}
          onDragOver={(itemId) => setDragOverId(itemId as BusinessSnapshotSectionId)}
          onDragLeave={() => setDragOverId(null)}
          onDrop={() => handleDrop(sectionId)}
          onDragEnd={handleDragEnd}
          onRemove={() => setSectionVisible(sectionId, false)}
          canRemove={visibleCount > 1}
          className={tileClass}
        >
          {content}
        </FeedCustomizeChrome>
      );
    });

  const showMoneyFlow = visibility["money-in"] || visibility["money-out"];
  const showWidgets = visibility["recent-payments"] || visibility["accounts-watchlist"];

  return (
    <section
      className={[
        "agent-hub-activity-panel",
        "business-snapshot-panel",
        layoutVariant === "feed-v2" ? "business-snapshot-panel--feed-v2" : "",
        customizeMode ? "business-snapshot-panel--customize" : "",
        hideMoneyValues ? "business-snapshot-panel--privacy-on" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-labelledby="business-snapshot-title"
      aria-describedby={
        layoutVariant === "feed-v2" ? "business-snapshot-lead" : undefined
      }
    >
      <header className="business-snapshot-panel__page-header">
        <Typography
          id="business-snapshot-title"
          className="agent-hub-activity-panel__heading business-snapshot-panel__title"
          variant={layoutVariant === "feed-v2" ? "h2" : "strong"}
          as="h2"
          mb={0}
        >
          {layoutVariant === "feed-v2"
            ? BUSINESS_FEED_V2_SNAPSHOT_SECTION_TITLE
            : "Business snapshot"}
        </Typography>
        {layoutVariant === "feed-v2" ? (
          <Typography
            id="business-snapshot-lead"
            className="business-feed-v2-layout__section-lead business-snapshot-panel__lead"
            variant="small"
            as="p"
            mb={0}
            color="blackOpacity65"
          >
            {BUSINESS_FEED_V2_SNAPSHOT_SECTION_LEAD}
          </Typography>
        ) : null}
      </header>

      <div className="business-snapshot-panel__content">
        {layoutVariant === "feed-v2" ? (
          renderFeedV2Tiles()
        ) : (
          <>
            {visibility["cash-forecast"] ? renderCashForecast() : null}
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
                {visibility["money-in"] ? renderMoneyIn() : null}
                {visibility["money-out"] ? renderMoneyOut() : null}
              </div>
            ) : null}
            {showWidgets ? (
              <div className="business-snapshot-panel__widgets">
                {visibility["recent-payments"] ? sectionContent["recent-payments"] : null}
                {visibility["accounts-watchlist"] ? sectionContent["accounts-watchlist"] : null}
              </div>
            ) : null}
            {visibility["cash-in-out"] ? renderCashInOut() : null}
          </>
        )}
      </div>

      {showDialogCustomize ? (
        <div className="business-snapshot-panel__customize">
          <ButtonNext
            variantType="subtle"
            size="medium"
            onClick={() => setCustomizeOpen(true)}
          >
            Customise snapshot
          </ButtonNext>
        </div>
      ) : null}

      {showDialogCustomize && customizeOpen ? (
        <BusinessSnapshotCustomizeDialog onClose={() => setCustomizeOpen(false)} />
      ) : null}
    </section>
  );
}
