import { useState } from "react";
import { ResponsiveLine } from "@nivo/line";
import baseTokens from "@sage/design-tokens/js/base/es6";
import { Option, Select } from "carbon-react/lib/components/select";
import Typography from "carbon-react/lib/components/typography";
import {
  BANK_ACTIVITY_RANGES,
  formatBankBalance,
  getAccountReconnectWarning,
  getBankBalanceHistory,
  type BankActivityRangeId,
  type BankAccountDetail,
  type BankBalanceHistoryPoint,
} from "../../data/bankAccountsData";
import BankCopilotSummaryBanner from "./BankCopilotSummaryBanner";
import BankReconnectWarning from "./BankReconnectWarning";

/** PROTOTYPE: hidden while we explore balance-first summary — restore when Copilot pod returns. */
const SHOW_COPILOT_SUMMARY_POD = false;

type BankAccountSummaryProps = {
  account: BankAccountDetail;
  /**
   * `default` — chart + compact balances (v1).
   * `balances` — no chart; large figures for bank and transaction balance (v2).
   * With `copilotRemainingCount`, v3 uses a 2×2 figure grid on the left
   * and shows the chart on the right.
   */
  variant?: "default" | "balances";
  /**
   * When set, embeds the compact balances and chart layout, including when
   * every pending transaction has been processed.
   * layout — used by v3.
   */
  copilotRemainingCount?: number;
  /** Posted count for the embedded Copilot banner when it sits in figures. */
  copilotProcessedCount?: number;
  /** Reconnect alert is shown in the page banner — hide the inline duplicate. */
  reconnectWarningAtPageTop?: boolean;
  /** When false, hides reconnect warnings in the summary figures. */
  showReconnectWarning?: boolean;
  /** Copilot banner sits in figures when reconnect uses the top strip. */
  copilotBannerInFigures?: boolean;
};

function compactCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function summaryFigures(account: BankAccountDetail) {
  const pendingTotal = account.transactions
    .filter((transaction) => transaction.status === "unprocessed")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const transactionBalance = account.balance + pendingTotal;
  const sevenDayChange = account.balanceHistory.at(-1)!.balance
    - account.balanceHistory[0].balance;

  return { transactionBalance, sevenDayChange };
}

/** Snapshot of pending lines for the Copilot “since you’ve been gone” blurb. */
function pendingInsight(account: BankAccountDetail) {
  const pending = account.transactions.filter(
    (transaction) => transaction.status === "unprocessed",
  );
  const moneyOut = pending
    .filter((transaction) => transaction.amount < 0)
    .reduce((total, transaction) => total + transaction.amount, 0);
  const moneyIn = pending
    .filter((transaction) => transaction.amount > 0)
    .reduce((total, transaction) => total + transaction.amount, 0);

  return {
    count: pending.length,
    moneyOut,
    moneyIn,
  };
}

function pendingCommentary(
  account: BankAccountDetail,
  postedCountLabel: string,
) {
  const { count, moneyOut, moneyIn } = pendingInsight(account);
  const countLabel = count.toLocaleString("en-GB");
  const outLabel = formatBankBalance(Math.abs(moneyOut));
  const inLabel = formatBankBalance(moneyIn);

  const postedLine = `Copilot posted ${postedCountLabel} transactions for you.`;
  const incomeLine = "Income is up over the last 7 days.";
  if (count === 0) {
    return `${postedLine} Nothing pending right now. ${incomeLine}`;
  }

  const pendingIntro = count === 1
    ? "You've still got 1 pending"
    : `You've still got ${countLabel} pending`;

  if (moneyOut < 0 && moneyIn > 0) {
    return `${postedLine} ${pendingIntro}, ${outLabel} going out and ${inLabel} coming in. ${incomeLine}`;
  }
  if (moneyOut < 0) {
    return `${postedLine} ${pendingIntro} totaling ${outLabel} out. ${incomeLine}`;
  }
  if (moneyIn > 0) {
    return `${postedLine} ${pendingIntro} totaling ${inLabel} in. ${incomeLine}`;
  }
  return `${postedLine} ${pendingIntro}. ${incomeLine}`;
}

function balanceHistoryChartData(history: BankBalanceHistoryPoint[]) {
  return [{
    id: "Closing balance",
    data: history.map((point) => ({ x: point.date, y: point.balance })),
  }];
}

const chartYAxisInset = Number.parseFloat(baseTokens.spacing600);

/** Closing balance line chart shared by the fixed seven-day and selectable views. */
function BalanceHistoryChart({
  account,
  compact = false,
  rangeId = "7-days",
}: {
  account: BankAccountDetail;
  compact?: boolean;
  rangeId?: BankActivityRangeId;
}) {
  const range = BANK_ACTIVITY_RANGES.find(({ id }) => id === rangeId)
    ?? BANK_ACTIVITY_RANGES[0];
  const history = getBankBalanceHistory(account, rangeId);
  const margin = compact
    ? { top: 8, right: 4, bottom: 22, left: chartYAxisInset }
    : { top: 12, right: 8, bottom: 28, left: chartYAxisInset };

  return (
    <div
      className="bank-account-summary__chart-plot"
      role="img"
      aria-label={`Closing balance for ${range.label.toLowerCase()}, ending at ${formatBankBalance(account.balance)}`}
    >
      <ResponsiveLine
        data={balanceHistoryChartData(history)}
        colors={["var(--colorsActionMajor500)"]}
        margin={margin}
        xScale={{ type: "point" }}
        yScale={{ type: "linear", min: "auto", max: "auto", stacked: false }}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: compact ? 6 : 10,
          format: (value) => String(value).slice(0, 6),
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: compact ? 6 : 8,
          tickValues: 3,
          format: (value) => compactCurrency(Number(value)),
        }}
        enableGridX={false}
        enableArea
        areaOpacity={0.08}
        curve="monotoneX"
        lineWidth={2}
        pointSize={0}
        useMesh
        tooltip={({ point }) => (
          <div className="bank-account-summary__chart-tooltip">
            <span>{point.data.xFormatted ?? point.data.x}</span>
            <strong>{formatBankBalance(Number(point.data.y))}</strong>
          </div>
        )}
        theme={{
          axis: {
            ticks: {
              text: {
                fill: "var(--colorsUtilityYin055)",
                fontFamily: "var(--fontFamily)",
                fontSize: 12,
              },
            },
          },
          grid: {
            line: { stroke: "var(--colorsUtilityMajor075)", strokeWidth: 1 },
          },
        }}
      />
    </div>
  );
}

/** V3 — compact balances and Copilot summary beside the performance chart. */
function BankAccountSummaryWithCopilot({
  account,
  copilotRemainingCount,
  copilotProcessedCount = 0,
  reconnectWarningAtPageTop = false,
  showReconnectWarning = true,
  copilotBannerInFigures = false,
}: {
  account: BankAccountDetail;
  copilotRemainingCount: number;
  copilotProcessedCount?: number;
  reconnectWarningAtPageTop?: boolean;
  showReconnectWarning?: boolean;
  copilotBannerInFigures?: boolean;
}) {
  const [activityRange, setActivityRange] = useState<BankActivityRangeId>("7-days");
  const { transactionBalance } = summaryFigures(account);
  const activityRangeLabel = BANK_ACTIVITY_RANGES.find((range) => range.id === activityRange)?.label
    ?? BANK_ACTIVITY_RANGES[0].label;
  const reconnectWarning = getAccountReconnectWarning(account);
  const copilotPodContent = SHOW_COPILOT_SUMMARY_POD
    ? (() => {
      const postedCount = account.transactions.filter(
        (transaction) => transaction.status === "matched",
      ).length;
      const postedLabel = postedCount.toLocaleString("en-GB");
      const pendingCopy = pendingCommentary(account, postedLabel);

      return {
        pendingCopy,
        postedCount,
      };
    })()
    : null;

  return (
    <section
      className="bank-account-summary bank-account-summary--balances bank-account-summary--with-copilot"
      aria-label="Account summary"
    >
      <div className="bank-account-summary__figures">
        <dl className="bank-account-summary__metrics bank-account-summary__metrics--balances-stacked">
          <div className="bank-account-summary__metric bank-account-summary__metric--primary">
            <dt>Current balance</dt>
            <dd>
              <Typography variant="h2" as="span" margin={0}>
                {formatBankBalance(account.balance)}
              </Typography>
            </dd>
          </div>
          <div className="bank-account-summary__metric bank-account-summary__metric--secondary">
            <dt>Balance in Sage</dt>
            <dd>
              <Typography variant="h2" as="span" margin={0}>
                {formatBankBalance(transactionBalance)}
              </Typography>
            </dd>
          </div>
        </dl>
        {reconnectWarning && showReconnectWarning && !reconnectWarningAtPageTop ? (
          <BankReconnectWarning warning={reconnectWarning} />
        ) : null}
        {copilotBannerInFigures ? (
          <div className="bank-account-summary__copilot-banner">
            <BankCopilotSummaryBanner
              remainingCount={copilotRemainingCount}
              processedCount={copilotProcessedCount}
              embedded
              hideIllustration
            />
          </div>
        ) : null}
        {SHOW_COPILOT_SUMMARY_POD && copilotPodContent ? (
          <section
            className="bank-account-summary__copilot-pod"
            aria-labelledby="bank-account-copilot-pod-heading"
          >
            <div className="bank-account-summary__copilot-text">
              <h2
                id="bank-account-copilot-pod-heading"
                className="bank-account-summary__copilot-heading"
              >
                Since you&apos;ve been gone
              </h2>
              <p className="bank-account-summary__copilot-copy">
                {copilotPodContent.pendingCopy}
              </p>
            </div>
            <BankCopilotSummaryBanner
              remainingCount={copilotRemainingCount}
              processedCount={copilotPodContent.postedCount}
              embedded
              linkOnly
              actionLabel="Review with Copilot"
              secondaryAction
            />
          </section>
        ) : null}
      </div>

      <div className="bank-account-summary__chart-panel">
        <div className="bank-account-summary__chart-toolbar">
          <h2 className="bank-account-summary__chart-title">Bank activity</h2>
          <div className="bank-account-summary__range-select">
            {/* Invisible sizer — drives width to the selected label + chevron. */}
            <span className="bank-account-summary__range-select-sizer" aria-hidden="true">
              {activityRangeLabel}
            </span>
            <Select
              id="bank-activity-range"
              name="bank-activity-range"
              aria-label="Bank activity period"
              value={activityRange}
              size="small"
              transparent
              onChange={(event) => {
                setActivityRange(event.target.value as BankActivityRangeId);
              }}
            >
              {BANK_ACTIVITY_RANGES.map((range) => (
                <Option key={range.id} text={range.label} value={range.id} />
              ))}
            </Select>
          </div>
        </div>
        <BalanceHistoryChart account={account} compact rangeId={activityRange} />
      </div>
    </section>
  );
}

/** Balance-first summary — no chart; bank balance is the hero figure (v2). */
function BankAccountSummaryBalances({
  account,
  copilotRemainingCount,
  copilotProcessedCount,
  reconnectWarningAtPageTop,
  showReconnectWarning,
  copilotBannerInFigures,
}: {
  account: BankAccountDetail;
  copilotRemainingCount?: number;
  copilotProcessedCount?: number;
  reconnectWarningAtPageTop?: boolean;
  showReconnectWarning?: boolean;
  copilotBannerInFigures?: boolean;
}) {
  const { transactionBalance, sevenDayChange } = summaryFigures(account);
  const trendPositive = sevenDayChange >= 0;
  const showCopilot = typeof copilotRemainingCount === "number";

  if (showCopilot) {
    return (
      <BankAccountSummaryWithCopilot
        account={account}
        copilotRemainingCount={copilotRemainingCount}
        copilotProcessedCount={copilotProcessedCount}
        reconnectWarningAtPageTop={reconnectWarningAtPageTop}
        showReconnectWarning={showReconnectWarning}
        copilotBannerInFigures={copilotBannerInFigures}
      />
    );
  }

  return (
    <section
      className="bank-account-summary bank-account-summary--balances"
      aria-label="Account summary"
    >
      <dl className="bank-account-summary__metrics">
        <div className="bank-account-summary__metric bank-account-summary__metric--primary">
          <dt>Bank balance</dt>
          <dd>{formatBankBalance(account.balance)}</dd>
        </div>
        <div className="bank-account-summary__metric">
          <dt>Transaction balance</dt>
          <dd>{formatBankBalance(transactionBalance)}</dd>
        </div>
        <div className="bank-account-summary__metric">
          <dt>Last 7 days</dt>
          <dd
            className={
              trendPositive
                ? "bank-account-summary__trend bank-account-summary__trend--up"
                : "bank-account-summary__trend bank-account-summary__trend--down"
            }
          >
            {trendPositive ? "+" : ""}
            {formatBankBalance(sevenDayChange)}
          </dd>
        </div>
      </dl>
    </section>
  );
}

/** Account identity and derived reconciliation balances from the wireframe. */
export default function BankAccountSummary({
  account,
  variant = "default",
  copilotRemainingCount,
  copilotProcessedCount,
  reconnectWarningAtPageTop,
  showReconnectWarning,
  copilotBannerInFigures,
}: BankAccountSummaryProps) {
  if (variant === "balances") {
    return (
      <BankAccountSummaryBalances
        account={account}
        copilotRemainingCount={copilotRemainingCount}
        copilotProcessedCount={copilotProcessedCount}
        reconnectWarningAtPageTop={reconnectWarningAtPageTop}
        showReconnectWarning={showReconnectWarning}
        copilotBannerInFigures={copilotBannerInFigures}
      />
    );
  }

  const { transactionBalance, sevenDayChange } = summaryFigures(account);

  return (
    <section className="bank-account-summary" aria-label="Account summary">
      <div className="bank-account-summary__chart">
        <div className="bank-account-summary__header">
          <div className="bank-account-summary__chart-heading">
            <div>
              <h2>Bank performance</h2>
              <p>
                Closing balance, last 7 days{" "}
                <span className="bank-account-summary__trend">
                  {sevenDayChange >= 0 ? "+" : ""}{formatBankBalance(sevenDayChange)}
                </span>
              </p>
            </div>
          </div>

          <dl className="bank-account-summary__balances">
            <div>
              <dt>Bank balance</dt>
              <dd>{formatBankBalance(account.balance)}</dd>
            </div>
            <div>
              <dt>Transaction balance</dt>
              <dd>{formatBankBalance(transactionBalance)}</dd>
            </div>
          </dl>
        </div>
        <BalanceHistoryChart account={account} />
      </div>
    </section>
  );
}
