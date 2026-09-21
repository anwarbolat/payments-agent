import { useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  IconChevronDown,
  IconLayoutRows,
  IconTable,
} from "@tabler/icons-react";
import BankTransactionsClientChrome from "../../components/bank-account/BankTransactionsClientChrome";
import ShellIcon from "../../components/product-shell/ShellIcon";
import SoleTraderTransactionCardView from "./SoleTraderTransactionCardView";
import "./bank-accounts.css";
import "./transactions.css";

type ListViewMode = "card" | "table";

/**
 * Sole-trader Transactions — card layout from sole-trader-updates; table matches Period review.
 */
export default function SoleTraderTransactionsPage() {
  const [viewMode, setViewMode] = useState<ListViewMode>("card");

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
