import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconChevronDown } from "@tabler/icons-react";
import BankTransactionsClientChrome from "../../components/bank-account/BankTransactionsClientChrome";
import PrototypeFormBanner from "../../components/prototype/PrototypeFormBanner";
import ShellIcon from "../../components/product-shell/ShellIcon";
import SoleTraderTransactionCardView from "./SoleTraderTransactionCardView";
import "./bank-accounts.css";
import "./transactions.css";

/**
 * Sole-trader Transactions — card layout from sole-trader-updates.
 */
export default function SoleTraderTransactionsPage() {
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
      <PrototypeFormBanner />
      <div className="sole-trader-transactions-page__content">
        <BankTransactionsClientChrome
          title="Transactions"
          headerFinancialExtras={headerFinancialExtras}
          showCopilotLearningTile={false}
        />

        <SoleTraderTransactionCardView embedded />
      </div>
    </div>
  );
}
