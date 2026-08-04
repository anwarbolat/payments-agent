import { useState } from "react";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_RETURN_BOXES } from "./vatReturnPageData";

export default function VatReturnBreakdown() {
  const [expandedBox, setExpandedBox] = useState<number | null>(null);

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
        {VAT_RETURN_BOXES.map((item) => {
          const expanded = expandedBox === item.box;
          return (
            <li key={item.box} className={item.box === 5 ? "vat-breakdown__item vat-breakdown__item--net" : "vat-breakdown__item"}>
              <button
                type="button"
                className="vat-breakdown__button"
                aria-expanded={expanded}
                onClick={() => setExpandedBox(expanded ? null : item.box)}
              >
                <span className="vat-breakdown__number">{item.box}</span>
                <span className="vat-breakdown__label">{item.label}</span>
                <span className="vat-breakdown__amount">{item.amount}</span>
                <ShellIcon icon={expanded ? IconChevronUp : IconChevronDown} size={14} />
              </button>
              {expanded ? (
                <Typography className="vat-breakdown__detail" variant="small" as="p" m={0}>
                  Copilot reconciled this figure to the Q2 ledger and supporting transactions.
                </Typography>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
