import { useId, useMemo, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import { IconCheck, IconFilter2 } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import Link from "carbon-react/lib/components/link";
import {
  activityMatchesFilter,
  getInvoiceActivity,
  INVOICE_ACTIVITY_FILTERS,
  type InvoiceActivityFilterId,
  type InvoiceActivityItem,
} from "../../data/invoiceActivityData";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import { useInvoiceWorkspace } from "./InvoiceWorkspaceContext";

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

type InvoiceActivityPanelProps = {
  invoice: InvoiceListItem;
  onCompareVersions: () => void;
};

export default function InvoiceActivityPanel({
  invoice,
  onCompareVersions,
}: InvoiceActivityPanelProps) {
  const headingId = useId();
  const { commentsByInvoiceId, addComment } = useInvoiceWorkspace();
  const [comment, setComment] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Set<InvoiceActivityFilterId>>(
    () => new Set(INVOICE_ACTIVITY_FILTERS.map((item) => item.id)),
  );

  const items = useMemo(() => {
    const seeded = getInvoiceActivity(invoice);
    const comments = commentsByInvoiceId[invoice.id] ?? [];
    return [...comments, ...seeded].filter((item) =>
      activityMatchesFilter(item, selectedFilters),
    );
  }, [invoice, commentsByInvoiceId, selectedFilters]);

  const toggleFilter = (id: InvoiceActivityFilterId) => {
    setSelectedFilters((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isFiltered = selectedFilters.size < INVOICE_ACTIVITY_FILTERS.length;

  return (
    <section className="invoice-activity" aria-labelledby={headingId}>
      <div className="invoice-activity__header">
        <Typography id={headingId} className="invoice-activity__heading" variant="strong" as="h3" mb={0}>
          Activity
        </Typography>
        <div
          className={[
            "invoice-toolbar__filter",
            filterOpen ? "invoice-toolbar__filter--open" : "",
            isFiltered ? "invoice-toolbar__filter--active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <PopoverContainer
            position="left"
            open={filterOpen}
            onOpen={() => setFilterOpen(true)}
            onClose={() => setFilterOpen(false)}
            openButtonAriaLabel={
              isFiltered
                ? `Filter activity, ${selectedFilters.size} of ${INVOICE_ACTIVITY_FILTERS.length} shown`
                : "Filter activity"
            }
            containerAriaLabel="Activity types"
            p={0}
            borderRadius="borderRadius200"
            renderOpenComponent={({
              tabIndex,
              onClick,
              ref,
              "aria-label": ariaLabel,
              "aria-expanded": ariaExpanded,
              "aria-haspopup": ariaHasPopup,
              "data-element": dataElement,
              id,
            }) => (
              <button
                type="button"
                className="invoice-toolbar__icon-button"
                ref={(node) => assignPopoverButtonRef(node, ref)}
                tabIndex={tabIndex}
                onClick={onClick}
                id={id}
                data-element={dataElement}
                aria-label={ariaLabel}
                aria-expanded={ariaExpanded}
                aria-haspopup={ariaHasPopup}
              >
                <ShellIcon icon={IconFilter2} size={16} />
              </button>
            )}
            renderCloseComponent={() => <span className="invoice-toolbar__filter-close-slot" />}
          >
            <div className="invoice-activity__filter-panel">
              <Typography variant="strong" as="h4" mb={1}>
                Show these types
              </Typography>
              <ul className="invoice-activity__filter-list">
                {INVOICE_ACTIVITY_FILTERS.map((option) => {
                  const selected = selectedFilters.has(option.id);
                  return (
                    <li key={option.id}>
                      <button
                        type="button"
                        className="invoice-activity__filter-option"
                        aria-pressed={selected}
                        onClick={() => toggleFilter(option.id)}
                      >
                        <span>{option.label}</span>
                        {selected ? <ShellIcon icon={IconCheck} size={16} /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </PopoverContainer>
        </div>
      </div>

      <form
        className="invoice-activity__composer"
        onSubmit={(event) => {
          event.preventDefault();
          addComment(invoice.id, comment);
          setComment("");
        }}
      >
        <Textarea
          label="Add a comment"
          value={comment}
          rows={2}
          onChange={(event) => setComment(event.target.value)}
        />
        <ButtonNext
          variantType="secondary"
          size="small"
          disabled={!comment.trim()}
          onClick={() => {
            addComment(invoice.id, comment);
            setComment("");
          }}
        >
          Add comment
        </ButtonNext>
      </form>

      {items.length === 0 ? (
        <Typography variant="p" as="p" color="var(--colorsUtilityYin065)">
          No activity matches these filters.
        </Typography>
      ) : (
        <div className="invoice-activity__timeline">
          <ol className="invoice-activity__list">
            {items.map((item) => (
              <ActivityRow key={item.id} item={item} onCompareVersions={onCompareVersions} />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

function ActivityRow({
  item,
  onCompareVersions,
}: {
  item: InvoiceActivityItem;
  onCompareVersions: () => void;
}) {
  return (
    <li className="invoice-activity__item">
      <div className="invoice-activity__item-body">
        <span className="invoice-activity__metadata">
          <span className="invoice-activity__actor">{item.actor}</span>
          <Typography variant="small" as="span" mb={0} className="invoice-activity__time">
            {item.timestamp}
          </Typography>
        </span>
        <Typography variant="p" as="span" mb={0} className="invoice-activity__title">
          {item.title}
        </Typography>
        <span className="invoice-activity__preview">{item.preview}</span>
        {item.compareVersions ? (
          <Link onClick={onCompareVersions}>Compare versions</Link>
        ) : null}
      </div>
    </li>
  );
}
