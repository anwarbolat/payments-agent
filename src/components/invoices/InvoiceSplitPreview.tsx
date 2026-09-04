import { useEffect, useRef, useState, type MutableRefObject } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowsMaximize, IconX } from "@tabler/icons-react";
import ProductPageTabs from "../product-tabs/ProductPageTabs";
import ShellIcon from "../product-shell/ShellIcon";
import InvoiceDocumentView from "../invoice-document/InvoiceDocumentView";
import { buildInvoiceDocument } from "../../data/invoiceDetailData";
import {
  INVOICE_LIFECYCLE_LABELS,
  formatInvoiceGbp,
  type InvoiceListItem,
} from "../../data/invoicesPageData";
import type { InvoiceActionId } from "../../data/invoiceActions";
import InvoiceActivityPanel from "./InvoiceActivityPanel";
import { InvoiceHeaderActions } from "./InvoiceRowActions";

const PREVIEW_TABS = [
  { id: "overview", label: "Overview", panelId: "invoice-preview-overview" },
  { id: "activity", label: "Activity", panelId: "invoice-preview-activity" },
] as const;

type InvoiceSplitPreviewProps = {
  invoice: InvoiceListItem;
  listPercent: number;
  onListPercentChange: (percent: number) => void;
  onClose: () => void;
  onExpand: () => void;
  onAction: (actionId: InvoiceActionId, invoice: InvoiceListItem) => void;
  headingRef: MutableRefObject<HTMLHeadingElement | null>;
};

export default function InvoiceSplitPreview({
  invoice,
  listPercent,
  onListPercentChange,
  onClose,
  onExpand,
  onAction,
  headingRef,
}: InvoiceSplitPreviewProps) {
  const [tabId, setTabId] = useState<"overview" | "activity">("overview");
  const [previewedId, setPreviewedId] = useState(invoice.id);
  if (previewedId !== invoice.id) {
    setPreviewedId(invoice.id);
    setTabId("overview");
  }
  const document = buildInvoiceDocument(invoice);

  useEffect(() => {
    headingRef.current?.focus();
  }, [invoice.id, headingRef]);

  return (
    <>
      <InvoiceSplitResizeHandle listPercent={listPercent} onChange={onListPercentChange} />
      <aside
        className="invoice-split__preview"
        aria-label={`Invoice ${invoice.number}`}
      >
        <header className="invoice-split__preview-header">
          <div className="invoice-split__preview-identity">
            <h2
              ref={headingRef}
              className="invoice-split__preview-title"
              tabIndex={-1}
            >
              {invoice.number}
            </h2>
            <span className="invoice-split__status">
              {INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus]}
            </span>
          </div>
          <div className="invoice-split__preview-controls">
            <InvoiceHeaderActions
              invoice={invoice}
              onAction={onAction}
              includeExpand={false}
            />
            <ButtonNext
              variant="default"
              variantType="subtle"
              size="medium"
              aria-label="Open full page"
              onClick={onExpand}
            >
              <ShellIcon icon={IconArrowsMaximize} size={16} />
            </ButtonNext>
            <ButtonNext
              variant="default"
              variantType="subtle"
              size="medium"
              aria-label="Close invoice preview"
              onClick={onClose}
            >
              <ShellIcon icon={IconX} size={16} />
            </ButtonNext>
          </div>
        </header>

        <div className="invoice-split__preview-body">
          <ProductPageTabs
            ariaLabel="Invoice preview"
            selectedTabId={tabId}
            onTabChange={(id) => setTabId(id)}
            tabs={PREVIEW_TABS}
            variant="underline"
          >
            {tabId === "overview" ? (
              <div id="invoice-preview-overview" role="tabpanel">
                <InvoiceOverview invoice={invoice} />
                <InvoiceDocumentView invoice={document} />
              </div>
            ) : (
              <div id="invoice-preview-activity" role="tabpanel">
                <InvoiceActivityPanel
                  invoice={invoice}
                  onCompareVersions={() => onAction("compare-versions", invoice)}
                />
              </div>
            )}
          </ProductPageTabs>
        </div>
      </aside>
    </>
  );
}

function InvoiceOverview({ invoice }: { invoice: InvoiceListItem }) {
  return (
    <section className="invoice-overview" aria-labelledby="invoice-overview-customer">
      <Typography id="invoice-overview-customer" variant="h3" as="h3" mb={2}>
        {invoice.customer}
      </Typography>
      <div className="invoice-overview__record">
        <div className="invoice-overview__column">
          <p className="invoice-overview__label">Email</p>
          <Link href={`mailto:${invoice.customerEmail}`}>{invoice.customerEmail}</Link>
          <p className="invoice-overview__label">Phone</p>
          <Link href={`tel:${invoice.customerPhone.replace(/\s/g, "")}`}>
            {invoice.customerPhone}
          </Link>
        </div>
        <div className="invoice-overview__column">
          <p className="invoice-overview__label">Invoice address</p>
          <p className="invoice-overview__value">{invoice.addressLines.join(", ")}</p>
          <p className="invoice-overview__label">Shipping address</p>
          <p className="invoice-overview__value">
            {invoice.shippingSameAsInvoice
              ? "Same as invoice address"
              : invoice.shippingAddressLines.join(", ")}
          </p>
        </div>
      </div>
      <p className="invoice-overview__outstanding">
        Outstanding {formatInvoiceGbp(invoice.outstandingGbp)}
      </p>
    </section>
  );
}

function InvoiceSplitResizeHandle({
  listPercent,
  onChange,
}: {
  listPercent: number;
  onChange: (percent: number) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startPercent: number; width: number } | null>(null);

  useEffect(() => {
    if (!isDragging) return undefined;

    const onMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const delta = ((event.clientX - drag.startX) / drag.width) * 100;
      onChange(Math.min(70, Math.max(30, drag.startPercent + delta)));
    };
    const onUp = () => {
      setIsDragging(false);
      dragRef.current = null;
      document.body.classList.remove("invoice-split-resizing");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [isDragging, onChange]);

  return (
    <button
      type="button"
      className={[
        "invoice-split__resize",
        isDragging ? "invoice-split__resize--dragging" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Resize invoice preview"
      aria-orientation="vertical"
      aria-valuenow={Math.round(listPercent)}
      aria-valuemin={30}
      aria-valuemax={70}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const row = event.currentTarget.closest(".invoice-split");
        dragRef.current = {
          startX: event.clientX,
          startPercent: listPercent,
          width: row instanceof HTMLElement ? row.getBoundingClientRect().width : window.innerWidth,
        };
        setIsDragging(true);
        document.body.classList.add("invoice-split-resizing");
      }}
    />
  );
}

export { InvoiceOverview };
