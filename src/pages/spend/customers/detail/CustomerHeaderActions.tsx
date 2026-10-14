import { IconDotsVertical } from "@tabler/icons-react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../../../../components/product-shell/ShellIcon";
import type { CustomerRecord } from "../../../../data/customerDetailData";
import "../../../../components/list-page/entity-list-page.css";

type CustomerHeaderActionsProps = {
  customer: CustomerRecord;
  archived: boolean;
  onNewInvoice: () => void;
  onStatementSent: () => void;
  onArchiveToggle: () => void;
};

/**
 * One primary action, one secondary, the rest in the overflow menu —
 * same order as the Customers list header.
 */
export default function CustomerHeaderActions({
  customer,
  archived,
  onNewInvoice,
  onStatementSent,
  onArchiveToggle,
}: CustomerHeaderActionsProps) {
  const hasInvoices = customer.invoices.length > 0;

  return (
    <div className="customer-detail__actions">
      <span className="customer-detail__menu-host">
        <ActionPopover
          aria-label={`More actions for ${customer.name}`}
          renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
            const {
              "aria-expanded": ariaExpanded,
              "aria-haspopup": ariaHasPopup,
              ...restAria
            } = ariaAttributes;

            return (
              <button
                type="button"
                className="entity-list-page__menu-button"
                tabIndex={tabIndex}
                data-element={dataElement}
                aria-haspopup={ariaHasPopup as "true"}
                aria-expanded={ariaExpanded === "true"}
                {...restAria}
              >
                <ShellIcon icon={IconDotsVertical} size={16} />
              </button>
            );
          }}
        >
          <ActionPopoverItem onClick={onArchiveToggle}>
            {archived ? "Restore customer" : "Archive customer"}
          </ActionPopoverItem>
        </ActionPopover>
      </span>
      {/* PROTOTYPE: statement send is simulated with a success toast. */}
      {hasInvoices ? (
        <ButtonNext variantType="secondary" size="medium" onClick={onStatementSent}>
          Send statement
        </ButtonNext>
      ) : null}
      <ButtonNext variantType="primary" size="medium" onClick={onNewInvoice} disabled={archived}>
        New invoice
      </ButtonNext>
    </div>
  );
}
