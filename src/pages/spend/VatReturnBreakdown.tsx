import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Typography from "carbon-react/lib/components/typography";
import { IconDots } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_RETURN_BOXES } from "./vatReturnPageData";

export default function VatReturnBreakdown() {
  return (
    <section className="vat-breakdown" aria-labelledby="vat-breakdown-title">
      <header className="vat-breakdown__header">
        <Typography
          id="vat-breakdown-title"
          className="vat-breakdown__title"
          variant="h3"
          as="h2"
          m={0}
        >
          VAT return breakdown
        </Typography>
      </header>
      <ol className="vat-breakdown__list">
        {VAT_RETURN_BOXES.map((item) => (
          <li
            key={item.box}
            className={
              item.box === 5
                ? "vat-breakdown__item vat-breakdown__item--net"
                : "vat-breakdown__item"
            }
          >
            <div className="vat-breakdown__row">
              <span className="vat-breakdown__number">{item.box}</span>
              <span className="vat-breakdown__label">{item.label}</span>
              <span className="vat-breakdown__amount">{item.amount}</span>
              <span className="vat-breakdown__menu">
                <ActionPopover
                  aria-label={`More actions for VAT box ${item.box}: ${item.label}`}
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
                        className="vat-breakdown__menu-button"
                        tabIndex={tabIndex}
                        data-element={dataElement}
                        aria-haspopup={ariaHasPopup as "true"}
                        aria-expanded={ariaExpanded === "true"}
                        {...restAria}
                      >
                        <ShellIcon icon={IconDots} size={18} />
                      </button>
                    );
                  }}
                >
                  <ActionPopoverItem onClick={() => undefined}>
                    View calculation
                  </ActionPopoverItem>
                  <ActionPopoverItem onClick={() => undefined}>
                    View transactions
                  </ActionPopoverItem>
                  <ActionPopoverItem onClick={() => undefined}>
                    Ask Copilot
                  </ActionPopoverItem>
                </ActionPopover>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
