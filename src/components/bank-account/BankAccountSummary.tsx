import { useId, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ResponsiveLine } from "@nivo/line";
import baseTokens from "@sage/design-tokens/js/base/es6";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconBuildingBank, IconChevronDown } from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  BANK_ACTIVITY_RANGES,
  COMBINED_BANK_ACCOUNT_ID,
  formatBankBalance,
  getAccountReconnectWarning,
  getBankBalanceHistory,
  type BankActivityRangeId,
  type BankAccountDetail,
  type BankBalanceHistoryPoint,
} from "../../data/bankAccountsData";
import BankCopilotSummaryBanner from "./BankCopilotSummaryBanner";
import BankReconnectWarning from "./BankReconnectWarning";
import { useConnectedBankAccounts } from "../../hooks/useConnectedBankAccounts";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { getLogoKitUrl } from "../../utils/logoKit";
import ShellIcon from "../product-shell/ShellIcon";

/** PROTOTYPE: hidden while we explore balance-first summary — restore when Copilot pod returns. */
const SHOW_COPILOT_SUMMARY_POD = false;
const BANK_ACCOUNT_SELECT_LOGO_SIZE = 32;
const RECONCILIATION_BREAKDOWN_SHOW_LABEL = "Show summary";
const RECONCILIATION_BREAKDOWN_HIDE_LABEL = "Hide summary";

function conciseSyncLabel(lastSyncedAt: string) {
  const time = lastSyncedAt.split(",").at(-1)?.trim() ?? lastSyncedAt;
  return `Synced today, ${time.replace(/\s*(am|pm)$/i, "")}`;
}

function headerSyncLabel(lastSyncedAt: string) {
  const [datePart, timePart] = lastSyncedAt.split(",").map((part) => part.trim());
  const time = timePart?.replace(/\s*(am|pm)$/i, "") ?? "";
  return time && datePart ? `Synced ${datePart}, ${time}` : `Synced ${lastSyncedAt}`;
}

function BankAccountSelectLogo({ domain }: { domain: string }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = getLogoKitUrl(domain, BANK_ACCOUNT_SELECT_LOGO_SIZE);

  return (
    <span className="bank-account-summary__account-logo">
      {logoUrl && !logoFailed ? (
        <img
          src={logoUrl}
          alt=""
          width={BANK_ACCOUNT_SELECT_LOGO_SIZE}
          height={BANK_ACCOUNT_SELECT_LOGO_SIZE}
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <ShellIcon icon={IconBuildingBank} size={16} />
      )}
    </span>
  );
}

function BankAccountSelectLogoStack({ domains }: { domains: string[] }) {
  const visibleDomains = domains.filter(Boolean).slice(0, 3);

  return (
    <span className="bank-account-summary__account-logo-stack" aria-hidden="true">
      {visibleDomains.length ? (
        visibleDomains.map((domain) => (
          <BankAccountSelectLogo key={domain} domain={domain} />
        ))
      ) : (
        <span className="bank-account-summary__account-logo">
          <ShellIcon icon={IconBuildingBank} size={16} />
        </span>
      )}
    </span>
  );
}

function BankAccountSwitcher({
  account,
  connectedAccounts,
  variant = "panel",
  pageTitle,
}: {
  account: BankAccountDetail;
  connectedAccounts: BankAccountDetail[];
  variant?: "panel" | "header";
  pageTitle?: string;
}) {
  const navigate = useNavigate();
  const menuId = useId();
  const {
    closeMenu,
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();
  const isCombinedAccount = account.id === COMBINED_BANK_ACCOUNT_ID;
  const accountLabel = isCombinedAccount ? "All accounts" : account.name;
  const selectedAccountDomains = isCombinedAccount
    ? connectedAccounts.map(({ institutionDomain }) => institutionDomain)
    : [account.institutionDomain];
  const menuClassName = [
    "bank-account-summary__account-menu",
    menuMotion === "entering" ? "bank-account-summary__account-menu--entering" : "",
    menuMotion === "open" ? "bank-account-summary__account-menu--open" : "",
    menuMotion === "closing" ? "bank-account-summary__account-menu--closing" : "",
  ].filter(Boolean).join(" ");

  const selectAccount = (accountId: string) => {
    closeMenu();
    navigate(
      accountId === "all"
        ? PRODUCT_SHELL_ROUTES.bankTransactions
        : PRODUCT_SHELL_ROUTES.bankTransactions + "/" + accountId,
    );
  };

  const accountMenu = isMenuMounted ? (
        <div id={menuId} className={menuClassName} role="menu" aria-label="Bank accounts">
          <button
            type="button"
            role="menuitem"
            aria-current={isCombinedAccount ? "page" : undefined}
            className={`bank-account-summary__account-menu-item${isCombinedAccount ? " bank-account-summary__account-menu-item--current" : ""}`}
            onClick={() => selectAccount("all")}
          >
            <BankAccountSelectLogoStack
              domains={connectedAccounts.map(({ institutionDomain }) => institutionDomain)}
            />
            <span className="bank-account-summary__account-menu-copy">
              <span className="bank-account-summary__account-menu-name">All accounts</span>
              <span className="bank-account-summary__account-menu-meta">
                {connectedAccounts.length} connected accounts
              </span>
            </span>
          </button>
          {connectedAccounts.map((connectedAccount) => {
            const isCurrent = connectedAccount.id === account.id;

            return (
              <button
                key={connectedAccount.id}
                type="button"
                role="menuitem"
                aria-current={isCurrent ? "page" : undefined}
                className={`bank-account-summary__account-menu-item${isCurrent ? " bank-account-summary__account-menu-item--current" : ""}`}
                onClick={() => selectAccount(connectedAccount.id)}
              >
                <BankAccountSelectLogoStack domains={[connectedAccount.institutionDomain]} />
                <span className="bank-account-summary__account-menu-copy">
                  <span className="bank-account-summary__account-menu-name">
                    {connectedAccount.name}
                  </span>
                  <span className="bank-account-summary__account-menu-meta">
                    Last synced {connectedAccount.lastSyncedAt}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
  ) : null;

  if (variant === "header") {
    const switchLabel = isCombinedAccount
      ? `${connectedAccounts.length} connected accounts`
      : account.name;

    return (
      <div
        ref={wrapRef}
        className="bank-account-summary__account-selector bank-account-summary__account-selector--header"
      >
        <div className="bank-accounts-page__header-identity">
          <div className="bank-accounts-page__header-title-row">
            <BankAccountSelectLogoStack domains={selectedAccountDomains} />
            {pageTitle ? (
              <h1 className="bank-accounts-page__title">{pageTitle}</h1>
            ) : null}
          </div>
          <button
            ref={triggerRef}
            type="button"
            className={`bank-accounts-page__header-account-trigger${
              isMenuOpen ? " bank-accounts-page__header-account-trigger--open" : ""
            }`}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            aria-controls={isMenuMounted ? menuId : undefined}
            aria-label={`Choose bank account. Current: ${accountLabel}`}
            onClick={toggleMenu}
          >
            <span className="bank-accounts-page__header-account-switch">
              <span>{switchLabel}</span>
              <span className="bank-accounts-page__header-account-chevron" aria-hidden="true">
                <ShellIcon icon={IconChevronDown} size={16} />
              </span>
            </span>
            <span className="bank-accounts-page__header-account-divider" aria-hidden="true">
              ·
            </span>
            <span className="bank-accounts-page__header-account-sync">
              {headerSyncLabel(account.lastSyncedAt)}
            </span>
          </button>
        </div>
        {accountMenu}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="bank-account-summary__account-selector">
      <button
        ref={triggerRef}
        type="button"
        className={`bank-account-summary__account-trigger${isMenuOpen ? " bank-account-summary__account-trigger--open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        aria-label={`Choose bank account. Current: ${accountLabel}`}
        onClick={toggleMenu}
      >
        <BankAccountSelectLogoStack domains={selectedAccountDomains} />
        <span className="bank-account-summary__account-copy">
          <span className="bank-account-summary__account-name-row">
            <span className="bank-account-summary__account-name">{accountLabel}</span>
            <span className="bank-account-summary__account-chevron" aria-hidden="true">
              <ShellIcon icon={IconChevronDown} size={16} />
            </span>
          </span>
          <span className="bank-account-summary__account-sync">
            {conciseSyncLabel(account.lastSyncedAt)}
          </span>
        </span>
      </button>
      {accountMenu}
    </div>
  );
}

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
  /** Merges account switcher, balances, and page actions into the page header. */
  layout?: "default" | "merged-header";
  /** Page title when `layout` is `merged-header`. */
  pageTitle?: string;
  /** More-actions menu rendered beside reconciliation in the merged header. */
  headerActions?: ReactNode;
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
  const pendingTransactions = account.transactions.filter(
    (transaction) => transaction.status === "unprocessed",
  );
  const pendingTotal = pendingTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const pendingMoneyIn = pendingTransactions
    .filter((transaction) => transaction.amount > 0)
    .reduce((total, transaction) => total + transaction.amount, 0);
  const pendingMoneyOut = Math.abs(pendingTransactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((total, transaction) => total + transaction.amount, 0));
  const transactionBalance = account.balance + pendingTotal;
  const sevenDayChange = account.balanceHistory.at(-1)!.balance
    - account.balanceHistory[0].balance;

  return {
    pendingMoneyIn,
    pendingMoneyOut,
    transactionBalance,
    sevenDayChange,
  };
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
                fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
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

/** Compact reconciliation figures beside the account selector. */
function BankAccountSummaryWithCopilot({
  account,
  copilotRemainingCount,
  copilotProcessedCount = 0,
  reconnectWarningAtPageTop = false,
  showReconnectWarning = true,
  copilotBannerInFigures = false,
  layout = "default",
  pageTitle,
  headerActions,
}: {
  account: BankAccountDetail;
  copilotRemainingCount: number;
  copilotProcessedCount?: number;
  reconnectWarningAtPageTop?: boolean;
  showReconnectWarning?: boolean;
  copilotBannerInFigures?: boolean;
  layout?: "default" | "merged-header";
  pageTitle?: string;
  headerActions?: ReactNode;
}) {
  const { accounts: connectedAccounts } = useConnectedBankAccounts();
  const [reconciliationExpanded, setReconciliationExpanded] = useState(false);
  const {
    pendingMoneyIn,
    pendingMoneyOut,
    transactionBalance,
  } = summaryFigures(account);
  const balanceDifference = account.balance - transactionBalance;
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

  const balanceMetrics = (
    <dl className="bank-account-summary__metrics bank-account-summary__metrics--balances-stacked">
      <div className="bank-account-summary__metric bank-account-summary__metric--primary">
        <dt>{layout === "merged-header" ? "Bank balance" : "Current balance"}</dt>
        <dd>
          <Typography variant="h2" as="span" margin={0}>
            {formatBankBalance(account.balance)}
          </Typography>
        </dd>
      </div>
      <div className="bank-account-summary__metric bank-account-summary__metric--secondary">
        <dt>{layout === "merged-header" ? "Sage balance" : "Balance in Sage"}</dt>
        <dd>
          <Typography variant="h2" as="span" margin={0}>
            {formatBankBalance(transactionBalance)}
          </Typography>
        </dd>
      </div>
      <div className={
        layout === "merged-header"
          ? "bank-account-summary__metric bank-account-summary__metric--difference bank-account-summary__metric--difference-only"
          : "bank-account-summary__metric bank-account-summary__metric--difference"
      }
      >
        <dt>Difference</dt>
        <dd>
          <Typography variant="h2" as="span" margin={0}>
            {formatBankBalance(balanceDifference)}
          </Typography>
        </dd>
        {layout === "default" ? (
          <dd className="bank-account-summary__reconciliation-action">
            <ButtonNext
              type="button"
              className="bank-account-summary__reconciliation-link"
              size="medium"
              variantType="subtle"
              aria-expanded={reconciliationExpanded}
              aria-controls="bank-account-reconciliation-summary"
              onClick={() => setReconciliationExpanded((current) => !current)}
            >
              {reconciliationExpanded
                ? RECONCILIATION_BREAKDOWN_HIDE_LABEL
                : RECONCILIATION_BREAKDOWN_SHOW_LABEL}
              <ShellIcon icon={IconChevronDown} size={16} />
            </ButtonNext>
          </dd>
        ) : null}
      </div>
    </dl>
  );

  const reconciliationButton = (
    <ButtonNext
      type="button"
      className="bank-account-summary__reconciliation-link"
      size="medium"
      variantType="subtle"
      aria-expanded={reconciliationExpanded}
      aria-controls="bank-account-reconciliation-summary"
      onClick={() => setReconciliationExpanded((current) => !current)}
    >
      {reconciliationExpanded
        ? RECONCILIATION_BREAKDOWN_HIDE_LABEL
        : RECONCILIATION_BREAKDOWN_SHOW_LABEL}
      <ShellIcon icon={IconChevronDown} size={16} />
    </ButtonNext>
  );

  const reconciliationSummary = reconciliationExpanded ? (
    <section
      id="bank-account-reconciliation-summary"
      className="bank-account-summary__reconciliation-summary"
      aria-label={`Reconciliation summary for ${account.name}`}
      aria-live="polite"
    >
      <div className="bank-account-summary__reconciliation-table-wrap">
        <table className="bank-account-summary__reconciliation-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bank-account-summary__reconciliation-row--strong">
              <th scope="row">Current bank balance</th>
              <td>{formatBankBalance(account.balance)}</td>
            </tr>
            <tr>
              <th scope="row">Money in awaiting reconciliation</th>
              <td>{formatBankBalance(pendingMoneyIn)}</td>
            </tr>
            <tr>
              <th scope="row">Money out awaiting reconciliation</th>
              <td>{formatBankBalance(pendingMoneyOut)}</td>
            </tr>
            <tr className="bank-account-summary__reconciliation-row--strong">
              <th scope="row">Balance in Sage</th>
              <td>{formatBankBalance(transactionBalance)}</td>
            </tr>
            <tr>
              <th scope="row">Difference</th>
              <td className="bank-account-summary__reconciliation-difference">
                {formatBankBalance(balanceDifference)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  ) : null;

  if (layout === "merged-header") {
    return (
      <>
        <div className="bank-accounts-page__header-main">
          <BankAccountSwitcher
            account={account}
            connectedAccounts={connectedAccounts}
            variant="header"
            pageTitle={pageTitle}
          />
          <div className="bank-accounts-page__header-financials">
            {balanceMetrics}
            <div className="bank-accounts-page__header-financial-actions">
              {reconciliationButton}
              {headerActions}
            </div>
          </div>
        </div>
        {reconnectWarning && showReconnectWarning && !reconnectWarningAtPageTop ? (
          <BankReconnectWarning warning={reconnectWarning} />
        ) : null}
        {reconciliationSummary}
      </>
    );
  }

  return (
    <section
      className="bank-account-summary bank-account-summary--balances bank-account-summary--with-copilot"
      aria-label="Account summary"
    >
      <div className="bank-account-summary__figures">
        {balanceMetrics}
        {reconnectWarning && showReconnectWarning && !reconnectWarningAtPageTop ? (
          <BankReconnectWarning warning={reconnectWarning} />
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

      <div className="bank-account-summary__account-selector-panel">
        <BankAccountSwitcher account={account} connectedAccounts={connectedAccounts} />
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
      </div>

      {reconciliationSummary}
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
  layout,
  pageTitle,
  headerActions,
}: {
  account: BankAccountDetail;
  copilotRemainingCount?: number;
  copilotProcessedCount?: number;
  reconnectWarningAtPageTop?: boolean;
  showReconnectWarning?: boolean;
  copilotBannerInFigures?: boolean;
  layout?: "default" | "merged-header";
  pageTitle?: string;
  headerActions?: ReactNode;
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
        layout={layout}
        pageTitle={pageTitle}
        headerActions={headerActions}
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
  layout,
  pageTitle,
  headerActions,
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
        layout={layout}
        pageTitle={pageTitle}
        headerActions={headerActions}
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
