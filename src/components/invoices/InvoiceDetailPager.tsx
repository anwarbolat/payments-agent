import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { InvoiceListItem } from "../../data/invoicesPageData";

type InvoiceDetailPagerProps = {
  position: number;
  total: number;
  listLabel: string;
  previous?: InvoiceListItem;
  next?: InvoiceListItem;
  onOpen: (invoice: InvoiceListItem) => void;
};

/** Step through the list the user came from without going back to it. */
export default function InvoiceDetailPager({
  position,
  total,
  listLabel,
  previous,
  next,
  onOpen,
}: InvoiceDetailPagerProps) {
  if (total < 2) return null;

  return (
    <nav className="invoice-detail-pager" aria-label={`${listLabel} invoices`}>
      <span className="invoice-detail-pager__position">
        {position} of {total}
      </span>
      <ButtonNext
        variant="default"
        variantType="subtle"
        size="small"
        disabled={!previous}
        aria-label={previous ? `Previous invoice, ${previous.number}` : "No previous invoice"}
        onClick={() => previous && onOpen(previous)}
      >
        <ShellIcon icon={IconChevronLeft} size={16} />
      </ButtonNext>
      <ButtonNext
        variant="default"
        variantType="subtle"
        size="small"
        disabled={!next}
        aria-label={next ? `Next invoice, ${next.number}` : "No next invoice"}
        onClick={() => next && onOpen(next)}
      >
        <ShellIcon icon={IconChevronRight} size={16} />
      </ButtonNext>
    </nav>
  );
}
