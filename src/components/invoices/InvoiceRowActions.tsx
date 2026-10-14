import type { MouseEvent } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  IconCopy,
  IconDownload,
  IconLink,
  IconMail,
  IconMailCheck,
  IconPrinter,
  IconSend,
  IconTrash,
  IconCoins,
  IconX,
  IconRefresh,
  IconArrowsMaximize,
  IconEye,
  IconReceipt,
  IconArrowBackUp,
  IconChevronDown,
  IconDotsVertical,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import "../list-page/entity-list-page.css";
import {
  detailHeaderActions,
  lifecycleLeadingAction,
  lifecycleMenuActions,
  type InvoiceActionId,
} from "../../data/invoiceActions";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import "./InvoiceRowActions.css";

const ACTION_ICONS: Record<InvoiceActionId, TablerIcon> = {
  view: IconEye,
  expand: IconArrowsMaximize,
  email: IconMail,
  reminder: IconSend,
  "share-link": IconLink,
  print: IconPrinter,
  download: IconDownload,
  duplicate: IconCopy,
  void: IconX,
  delete: IconTrash,
  convert: IconRefresh,
  "record-payment": IconCoins,
  unallocate: IconArrowBackUp,
  "send-receipt": IconReceipt,
  "mark-as-sent": IconMailCheck,
  "compare-versions": IconEye,
};

function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="invoice-menu-item">
      <span className="invoice-menu-item__icon" aria-hidden>
        <ShellIcon icon={icon} size={16} />
      </span>
      <span className="invoice-menu-item__label">{label}</span>
    </span>
  ) as unknown as string;
}

type InvoiceRowActionsProps = {
  invoice: InvoiceListItem;
  onAction: (actionId: InvoiceActionId, invoice: InvoiceListItem) => void;
};

export default function InvoiceRowActions({ invoice, onAction }: InvoiceRowActionsProps) {
  const leading = lifecycleLeadingAction(invoice.lifecycleStatus);
  const menu = lifecycleMenuActions(invoice, { includeView: true });

  const stopRowClick = (event: MouseEvent) => {
    event.stopPropagation();
  };

  return (
    <div
      className="invoice-table__row-actions"
      onClick={stopRowClick}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {leading ? (
        <ButtonNext
          type="button"
          className="invoice-table__leading-button"
          size="small"
          variant="default"
          variantType="subtle"
          onClick={() => onAction(leading.id, invoice)}
        >
          {leading.label}
        </ButtonNext>
      ) : null}
      <ActionPopover
        aria-label={`More actions for ${invoice.number}`}
        rightAlignMenu
        renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
          const {
            "aria-expanded": ariaExpanded,
            "aria-haspopup": ariaHasPopup,
            ...restAria
          } = ariaAttributes;

          return (
            <button
              type="button"
              className="invoice-table__menu-button"
              tabIndex={tabIndex}
              data-element={dataElement}
              aria-haspopup={ariaHasPopup as "true"}
              aria-expanded={ariaExpanded === "true"}
              {...restAria}
            >
              <ShellIcon icon={IconChevronDown} size={16} />
            </button>
          );
        }}
      >
        {menu.map((item) => (
          <ActionPopoverItem key={item.id} onClick={() => onAction(item.id, invoice)}>
            {menuItemLabel(ACTION_ICONS[item.id], item.label)}
          </ActionPopoverItem>
        ))}
      </ActionPopover>
    </div>
  );
}

/**
 * Detail page header — overflow, then one secondary and one primary action,
 * in the same order as the Customer record header.
 */
export function InvoiceHeaderActions({ invoice, onAction }: InvoiceRowActionsProps) {
  const { primary, secondary, menu } = detailHeaderActions(invoice);

  return (
    <div className="invoice-header-actions">
      <span className="invoice-header-actions__menu-host">
        <ActionPopover
          aria-label={`More actions for ${invoice.number}`}
          rightAlignMenu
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
          {menu.map((item) => (
            <ActionPopoverItem key={item.id} onClick={() => onAction(item.id, invoice)}>
              {menuItemLabel(ACTION_ICONS[item.id], item.label)}
            </ActionPopoverItem>
          ))}
        </ActionPopover>
      </span>
      {secondary ? (
        <ButtonNext variantType="secondary" size="medium" onClick={() => onAction(secondary.id, invoice)}>
          {secondary.label}
        </ButtonNext>
      ) : null}
      {primary ? (
        <ButtonNext variantType="primary" size="medium" onClick={() => onAction(primary.id, invoice)}>
          {primary.label}
        </ButtonNext>
      ) : null}
    </div>
  );
}
