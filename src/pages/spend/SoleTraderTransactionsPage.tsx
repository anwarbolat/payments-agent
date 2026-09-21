import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  IconAdjustmentsHorizontal,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconArrowsExchange,
  IconChevronDown,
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
import SoleTraderTransactionCardView from "./SoleTraderTransactionCardView";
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
    <ActionPopover
      aria-label="Add"
      rightAlignMenu
      renderButton={({ ariaAttributes }) => {
        const {
          "aria-expanded": ariaExpanded,
          "aria-haspopup": ariaHasPopup,
          "aria-controls": ariaControls,
          "aria-describedby": ariaDescribedBy,
          "aria-labelledby": ariaLabelledBy,
        } = ariaAttributes;

        return (
          <ButtonNext
            variantType="primary"
            size="medium"
            aria-label="Add"
            aria-haspopup={ariaHasPopup as "true"}
            aria-expanded={ariaExpanded === "true"}
            aria-controls={ariaControls}
            aria-describedby={ariaDescribedBy}
            aria-labelledby={ariaLabelledBy}
          >
            <span className="bank-accounts-page__header-add-button-label">
              Add
              <ShellIcon icon={IconChevronDown} size={16} />
            </span>
          </ButtonNext>
        );
      }}
    >
      <ActionPopoverItem onClick={() => undefined}>Transaction</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Journal</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Import bank statement</ActionPopoverItem>
    </ActionPopover>
  );

  return (
    <div
      className="product-shell-page product-shell-page--full-width sole-trader-transactions-page bank-accounts-page--v1"
      aria-label="Transactions"
    >
      <div className="sole-trader-transactions-page__content">
        <BankTransactionsClientChrome
          title="Transactions"
          headerFinancialExtras={headerFinancialExtras}
          actionsMenu={headerActionsMenu}
          showCopilotLearningTile={false}
        />

        <SoleTraderTransactionCardView
          embedded
          listLayout={viewMode}
          listViewToggle={listViewToggle}
        />
      </div>
    </div>
  );
}
