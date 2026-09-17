import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconChevronDown } from "@tabler/icons-react";
import {
  BANK_ACCOUNTS,
  COMBINED_BANK_ACCOUNT_ID,
  formatBankBalance,
  getBankAccountById,
  type BankAccountDetail,
} from "../../data/bankAccountsData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import ShellIcon from "../product-shell/ShellIcon";
import BankAccountHeaderLogoStack from "./BankAccountHeaderLogoStack";

const ALL_ACCOUNTS_VALUE = COMBINED_BANK_ACCOUNT_ID;

/**
 * MOCK DATA — the repeat codings Copilot has spotted, behind Review 3 patterns.
 */
const COPILOT_LEARNING_PATTERNS = [
  {
    id: "booker-raw-materials",
    title: "Booker Wholesale is usually Raw materials · Standard 20% VAT",
    evidence: "Based on 9 similar transactions",
  },
  {
    id: "thames-water-utilities",
    title: "Thames Water direct debits are usually Utilities · Zero 0% VAT",
    evidence: "Based on 6 monthly charges",
  },
  {
    id: "royal-mail-postage",
    title: "Royal Mail is usually Office supplies · Zero 0% VAT",
    evidence: "Based on 4 previous payments",
  },
] as const;

function initialAccountChooserValue(account: BankAccountDetail | undefined) {
  if (account?.id && account.id !== COMBINED_BANK_ACCOUNT_ID) {
    return account.id;
  }

  return ALL_ACCOUNTS_VALUE;
}

/** PROTOTYPE: bank balance, Sage balance, and the gap still waiting to post. */
function headerBalancesForAccount(currentAccount: BankAccountDetail | undefined) {
  if (!currentAccount) return null;

  const waiting = currentAccount.transactions
    .filter((transaction) => transaction.status === "unprocessed")
    .reduce((total, transaction) => total + transaction.amount, 0);

  return {
    bank: currentAccount.balance,
    sage: currentAccount.balance - waiting,
    difference: waiting,
  };
}

export type BankTransactionsClientChromeProps = {
  title: string;
  /** Shown in the financial-actions row before the ⋯ menu — e.g. Add or view toggle. */
  headerFinancialExtras?: ReactNode;
  /** Bank account actions popover — parent supplies reconnect-specific items when needed. */
  actionsMenu: ReactNode;
  /** When set, the account chooser opens on this account instead of all accounts. */
  initialAccount?: BankAccountDetail;
  /** Controlled account filter — use with onSelectedAccountChange on Banking v1. */
  selectedAccountValue?: string;
  onSelectedAccountChange?: (accountId: string) => void;
  /** Domains that show the alert badge on the logo stack (e.g. disconnected feeds). */
  alertLogoDomains?: ReadonlySet<string>;
};

/**
 * Merged Transactions header (logos, account switcher, balances) plus the Copilot
 * learning tile — shared by Banking v1 and the sole-trader Transactions route.
 */
export default function BankTransactionsClientChrome({
  title,
  headerFinancialExtras = null,
  actionsMenu,
  initialAccount,
  selectedAccountValue: selectedAccountValueProp,
  onSelectedAccountChange,
  alertLogoDomains,
}: BankTransactionsClientChromeProps) {
  const navigate = useNavigate();
  const [internalAccountValue, setInternalAccountValue] = useState(() =>
    initialAccountChooserValue(initialAccount),
  );
  const selectedAccountValue = selectedAccountValueProp ?? internalAccountValue;

  const setSelectedAccountValue = (accountId: string) => {
    if (selectedAccountValueProp === undefined) {
      setInternalAccountValue(accountId);
    }
    onSelectedAccountChange?.(accountId);
  };
  const {
    closeMenu: closeAccountMenu,
    isMenuMounted: accountMenuMounted,
    isMenuOpen: accountMenuOpen,
    toggleMenu: toggleAccountMenu,
    triggerRef: accountMenuTriggerRef,
    wrapRef: accountMenuWrapRef,
  } = useAnimatedMenu();
  const [copilotPatternsOpen, setCopilotPatternsOpen] = useState(false);
  const [approvedPatternIds, setApprovedPatternIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  useEffect(() => {
    if (selectedAccountValueProp !== undefined) return;
    setInternalAccountValue(initialAccountChooserValue(initialAccount));
  }, [initialAccount?.id, selectedAccountValueProp]);

  const connectedAccountCount = BANK_ACCOUNTS.length;
  const currentAccount = useMemo(
    () => getBankAccountById(selectedAccountValue),
    [selectedAccountValue],
  );
  const headerBalances = useMemo(
    () => headerBalancesForAccount(currentAccount),
    [currentAccount],
  );
  const headerAccountLabel =
    selectedAccountValue === ALL_ACCOUNTS_VALUE
      ? `${connectedAccountCount} connected accounts`
      : getBankAccountById(selectedAccountValue)?.name ?? "Bank account";
  const headerLogoDomains =
    selectedAccountValue === ALL_ACCOUNTS_VALUE
      ? BANK_ACCOUNTS.map(({ institutionDomain }) => institutionDomain)
      : [getBankAccountById(selectedAccountValue)?.institutionDomain ?? ""];

  if (!headerBalances) {
    return null;
  }

  return (
    <>
      <header className="bank-accounts-page__header bank-accounts-page__header--merged">
        <div className="bank-accounts-page__header-main">
          <div className="bank-accounts-page__header-identity">
            <div className="bank-accounts-page__header-title-row">
              <BankAccountHeaderLogoStack
                domains={headerLogoDomains}
                alertDomains={alertLogoDomains}
              />
              <h1 className="bank-accounts-page__title">{title}</h1>
            </div>

            <div className="bank-accounts-page__header-account" ref={accountMenuWrapRef}>
              <button
                ref={accountMenuTriggerRef}
                type="button"
                className={`bank-accounts-page__header-account-trigger${
                  accountMenuOpen ? " bank-accounts-page__header-account-trigger--open" : ""
                }`}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                aria-label={`Choose bank account. Current: ${headerAccountLabel}`}
                onClick={toggleAccountMenu}
              >
                <span className="bank-accounts-page__header-account-switch">
                  <span>{headerAccountLabel}</span>
                  <span className="bank-accounts-page__header-account-chevron" aria-hidden>
                    <ShellIcon icon={IconChevronDown} size={16} />
                  </span>
                </span>
                <span className="bank-accounts-page__header-account-divider" aria-hidden>
                  ·
                </span>
                <span className="bank-accounts-page__header-account-sync">
                  Synced {currentAccount?.lastSyncedAt}
                </span>
              </button>

              {accountMenuMounted ? (
                <div
                  className={`bank-accounts-page__header-account-menu${
                    accountMenuOpen ? " bank-accounts-page__header-account-menu--open" : ""
                  }`}
                  role="menu"
                  aria-label="Bank accounts"
                >
                  <button
                    type="button"
                    role="menuitem"
                    aria-current={
                      selectedAccountValue === ALL_ACCOUNTS_VALUE ? "true" : undefined
                    }
                    className={`bank-accounts-page__header-account-menu-item${
                      selectedAccountValue === ALL_ACCOUNTS_VALUE
                        ? " bank-accounts-page__header-account-menu-item--current"
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedAccountValue(ALL_ACCOUNTS_VALUE);
                      closeAccountMenu();
                    }}
                  >
                    <BankAccountHeaderLogoStack
                      domains={BANK_ACCOUNTS.map(({ institutionDomain }) => institutionDomain)}
                      alertDomains={alertLogoDomains}
                    />
                    <span className="bank-accounts-page__header-account-menu-copy">
                      <span>All accounts</span>
                      <small>{connectedAccountCount} connected accounts</small>
                    </span>
                  </button>
                  {BANK_ACCOUNTS.map((bankAccount) => (
                    <button
                      key={bankAccount.id}
                      type="button"
                      role="menuitem"
                      aria-current={selectedAccountValue === bankAccount.id ? "true" : undefined}
                      className={`bank-accounts-page__header-account-menu-item${
                        selectedAccountValue === bankAccount.id
                          ? " bank-accounts-page__header-account-menu-item--current"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedAccountValue(bankAccount.id);
                        closeAccountMenu();
                      }}
                    >
                      <BankAccountHeaderLogoStack
                        domains={[bankAccount.institutionDomain]}
                        alertDomains={
                          alertLogoDomains?.has(bankAccount.institutionDomain)
                            ? alertLogoDomains
                            : undefined
                        }
                      />
                      <span className="bank-accounts-page__header-account-menu-copy">
                        <span>{bankAccount.name}</span>
                        <small>Last synced {bankAccount.lastSyncedAt}</small>
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="bank-accounts-page__header-financials">
            <dl className="bank-accounts-page__header-metrics">
              <div className="bank-accounts-page__header-metric">
                <dt>Bank balance</dt>
                <dd>{formatBankBalance(headerBalances.bank)}</dd>
              </div>
              <div className="bank-accounts-page__header-metric">
                <dt>Sage balance</dt>
                <dd>{formatBankBalance(headerBalances.sage)}</dd>
              </div>
              <div className="bank-accounts-page__header-metric">
                <dt>Difference</dt>
                <dd>{formatBankBalance(headerBalances.difference)}</dd>
              </div>
            </dl>

            <div className="bank-accounts-page__header-financial-actions">
              {headerFinancialExtras}
              {actionsMenu}
            </div>
          </div>
        </div>
      </header>

      <section
        className={
          copilotPatternsOpen
            ? "bank-accounts-page__copilot-learning-tile bank-accounts-page__copilot-learning-tile--expanded"
            : "bank-accounts-page__copilot-learning-tile"
        }
        aria-labelledby="bank-copilot-learning-title"
      >
        <div className="bank-accounts-page__copilot-learning-copy">
          <h2 id="bank-copilot-learning-title">Copilot is learning from your banking history</h2>
          <p className="bank-accounts-page__copilot-learning-summary">
            <span>Last 30 days: 79 of 85 suggestions posted unchanged</span>
            <span className="bank-accounts-page__copilot-learning-separator" aria-hidden />
            <span>93% accuracy, up from 85%</span>
          </p>
        </div>

        <div className="bank-accounts-page__copilot-learning-actions">
          <ButtonNext
            className="bank-accounts-page__copilot-learning-action"
            size="medium"
            variantType="subtle"
            onClick={() => navigate(PRODUCT_SHELL_ROUTES.bankingRules)}
          >
            Manage bank rules
          </ButtonNext>
          <ButtonNext
            className="bank-accounts-page__copilot-learning-action"
            size="medium"
            variantType="subtle"
            aria-expanded={copilotPatternsOpen}
            aria-controls="bank-copilot-learning-patterns"
            onClick={() => setCopilotPatternsOpen((current) => !current)}
          >
            <span className="bank-accounts-page__copilot-pattern-toggle-label">
              <span>{copilotPatternsOpen ? "Hide patterns" : "Review 3 patterns"}</span>
              <span className="bank-accounts-page__copilot-pattern-toggle-sizer" aria-hidden>
                Review 3 patterns
              </span>
            </span>
            <ShellIcon icon={IconChevronDown} size={16} />
          </ButtonNext>
        </div>

        {copilotPatternsOpen ? (
          <div className="bank-accounts-page__copilot-patterns" id="bank-copilot-learning-patterns">
            <p className="bank-accounts-page__copilot-patterns-intro">
              Automate recurring transactions by approving these rules.
            </p>

            <div className="bank-accounts-page__copilot-pattern-list">
              {COPILOT_LEARNING_PATTERNS.map((pattern) => {
                const approved = approvedPatternIds.has(pattern.id);

                return (
                  <article key={pattern.id} className="bank-accounts-page__copilot-pattern">
                    <div className="bank-accounts-page__copilot-pattern-copy">
                      <h3>{pattern.title}</h3>
                      <p>{pattern.evidence}</p>
                    </div>
                    <ButtonNext
                      className="bank-accounts-page__copilot-pattern-approve"
                      variantType="secondary"
                      size="medium"
                      aria-pressed={approved}
                      onClick={() => {
                        setApprovedPatternIds((current) => {
                          const next = new Set(current);
                          if (approved) next.delete(pattern.id);
                          else next.add(pattern.id);
                          return next;
                        });
                      }}
                    >
                      {approved ? "Approved" : "Approve"}
                    </ButtonNext>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
