import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Button from "carbon-react/lib/components/button";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import {
  IconAdjustmentsHorizontal,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconArrowsExchange,
  IconDotsVertical,
  IconFileImport,
  IconRefresh,
  IconSettings,
  IconLayoutRows,
  IconTable,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import BankTransactionsClientChrome from "../../components/bank-account/BankTransactionsClientChrome";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { CONNECTED_BANKS } from "../../data/transactionsPageData";
import SoleTraderTransactionCardView from "./SoleTraderTransactionCardView";
import SoleTraderTransactionsTableView from "./SoleTraderTransactionsTableView";
import "./bank-accounts.css";
import "./transactions.css";

type ListViewMode = "card" | "table";

function bankActionLabel(icon: TablerIcon, label: string) {
  return (
    <span className="bank-accounts-page__header-actions-menu-item">
      <span aria-hidden>
        <ShellIcon icon={icon} size={16} />
      </span>
      {label}
    </span>
  ) as unknown as string;
}

/**
 * Sole-trader Transactions — card layout from sole-trader-updates; table matches Period review.
 */
export default function SoleTraderTransactionsPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ListViewMode>("card");
  const [isHeaderActionsOpen, setIsHeaderActionsOpen] = useState(false);

  const alertLogoDomains = useMemo(
    () =>
      new Set(
        CONNECTED_BANKS.filter((bank) => bank.connection === "action-needed").map(
          (bank) => bank.institutionDomain,
        ),
      ),
    [],
  );

  const listViewToggle = (
    <span className="transactions-page__view-toggle" role="group" aria-label="List view">
      <button
        type="button"
        className="transactions-page__view-toggle-button"
        aria-label="Card view"
        aria-pressed={viewMode === "card"}
        onClick={() => setViewMode("card")}
      >
        <ShellIcon icon={IconLayoutRows} size={18} />
      </button>
      <button
        type="button"
        className="transactions-page__view-toggle-button"
        aria-label="Table view"
        aria-pressed={viewMode === "table"}
        onClick={() => setViewMode("table")}
      >
        <ShellIcon icon={IconTable} size={18} />
      </button>
    </span>
  );

  const headerActionsMenu = (
    <div
      className={`bank-accounts-page__header-actions${
        isHeaderActionsOpen ? " bank-accounts-page__header-actions--open" : ""
      }`}
    >
      <ActionPopover
        aria-label="Bank account actions"
        rightAlignMenu
        onOpen={() => setIsHeaderActionsOpen(true)}
        onClose={() => setIsHeaderActionsOpen(false)}
        renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
          const {
            "aria-expanded": ariaExpanded,
            "aria-haspopup": ariaHasPopup,
            ...restAria
          } = ariaAttributes;

          return (
            <button
              type="button"
              className="bank-accounts-page__header-actions-button"
              tabIndex={tabIndex}
              data-element={dataElement}
              aria-haspopup={ariaHasPopup as "true"}
              aria-expanded={ariaExpanded === "true"}
              aria-label="Bank account actions"
              {...restAria}
            >
              <ShellIcon icon={IconDotsVertical} size={20} />
            </button>
          );
        }}
      >
        <ActionPopoverItem onClick={() => undefined}>
          {bankActionLabel(IconRefresh, "Refresh feed")}
        </ActionPopoverItem>
        <ActionPopoverDivider />
        <ActionPopoverItem onClick={() => undefined}>
          {bankActionLabel(IconArrowDownLeft, "New money in")}
        </ActionPopoverItem>
        <ActionPopoverItem onClick={() => undefined}>
          {bankActionLabel(IconArrowUpRight, "New money out")}
        </ActionPopoverItem>
        <ActionPopoverItem onClick={() => undefined}>
          {bankActionLabel(IconArrowsExchange, "New transfer")}
        </ActionPopoverItem>
        <ActionPopoverDivider />
        <ActionPopoverItem onClick={() => undefined}>
          {bankActionLabel(IconFileImport, "Import bank statement")}
        </ActionPopoverItem>
        <ActionPopoverDivider />
        <ActionPopoverItem
          onClick={() => {
            setIsHeaderActionsOpen(false);
            navigate(`${PRODUCT_SHELL_ROUTES.connections}#copilot-control`);
          }}
        >
          {bankActionLabel(IconAdjustmentsHorizontal, "Set Copilot Control")}
        </ActionPopoverItem>
        <ActionPopoverItem
          onClick={() => {
            setIsHeaderActionsOpen(false);
            navigate(PRODUCT_SHELL_ROUTES.connections);
          }}
        >
          {bankActionLabel(IconSettings, "Banking settings")}
        </ActionPopoverItem>
      </ActionPopover>
    </div>
  );

  const headerFinancialExtras = (
    <>
      <MultiActionButton text="Add" buttonType="primary" aria-label="Add">
        <Button onClick={() => undefined}>Transaction</Button>
        <Button onClick={() => undefined}>Journal</Button>
        <Button onClick={() => undefined}>Import bank statement</Button>
      </MultiActionButton>
      {listViewToggle}
    </>
  );

  return (
    <div
      className="product-shell-page sole-trader-transactions-page bank-accounts-page bank-accounts-page--v1"
      aria-label="Transactions"
    >
      <BankTransactionsClientChrome
        title="Transactions"
        headerFinancialExtras={headerFinancialExtras}
        actionsMenu={headerActionsMenu}
        alertLogoDomains={alertLogoDomains}
      />

      {viewMode === "card" ? (
        <SoleTraderTransactionCardView embedded />
      ) : (
        <SoleTraderTransactionsTableView />
      )}
    </div>
  );
}
