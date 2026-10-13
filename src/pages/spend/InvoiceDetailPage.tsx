import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Toast from "carbon-react/lib/components/toast";
import Typography from "carbon-react/lib/components/typography";
import InvoiceActionDialogs from "../../components/invoices/InvoiceActionDialogs";
import InvoiceDetailHeader from "../../components/invoices/InvoiceDetailHeader";
import InvoiceDetailModernDocument from "../../components/invoices/InvoiceDetailModernDocument";
import InvoiceDetailModernRail from "../../components/invoices/InvoiceDetailModernRail";
import InvoiceDetailPager from "../../components/invoices/InvoiceDetailPager";
import InvoiceDetailSummary from "../../components/invoices/InvoiceDetailSummary";
import PageBreadcrumbs from "../../components/page-breadcrumbs/PageBreadcrumbs";
import { useInvoiceWorkspace } from "../../components/invoices/InvoiceWorkspaceContext";
import { useInvoiceActionHandler } from "../../components/invoices/useInvoiceActionHandler";
import { buildInvoiceDocument } from "../../data/invoiceDetailData";
import {
  getInvoicesForTab,
  INVOICE_TABS,
  type InvoiceListItem,
  type InvoiceTabId,
} from "../../data/invoicesPageData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { getInvoiceStatusSummary } from "../../utils/invoiceDetailStatus";
import { compareInvoices } from "../../utils/invoiceListFilters";
import "../../components/invoices/invoice-detail-modern.css";
import "./invoices.css";

function isInvoiceTabId(value: string | null): value is InvoiceTabId {
  return INVOICE_TABS.some((tab) => tab.id === value);
}

/**
 * Full-page sales invoice — answers "what's owed, and what do I do next?"
 * Layout: identity + actions → amount and status → line items, with customer,
 * facts, and activity in a quiet rail. Works for every lifecycle state.
 */
export default function InvoiceDetailPage() {
  const { invoiceId = "" } = useParams<{ invoiceId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { invoices, getInvoice, statusMessage } = useInvoiceWorkspace();
  const invoice = getInvoice(invoiceId);

  const tabParam = searchParams.get("tab");
  const listTab: InvoiceTabId = isInvoiceTabId(tabParam) ? tabParam : invoice?.status ?? "outstanding";
  const listPath = `${PRODUCT_SHELL_ROUTES.invoices}?tab=${listTab}`;
  const listLabel = INVOICE_TABS.find((tab) => tab.id === listTab)?.label ?? "Invoices";

  const invoiceBreadcrumbs = useMemo(
    () => [{ label: "Invoices", to: PRODUCT_SHELL_ROUTES.invoices }],
    [],
  );

  const openInvoice = (target: InvoiceListItem) =>
    navigate(`${PRODUCT_SHELL_ROUTES.invoices}/${target.id}?tab=${listTab}`);
  const handleAction = useInvoiceActionHandler(openInvoice, openInvoice);

  // Same order as the list's default sort, so previous/next match what the user saw.
  const siblings = useMemo(
    () =>
      getInvoicesForTab(listTab, invoices).sort((left, right) =>
        compareInvoices(left, right, "invoiceDate", "desc"),
      ),
    [invoices, listTab],
  );
  const index = invoice ? siblings.findIndex((item) => item.id === invoice.id) : -1;

  // PROTOTYPE: workspace announcements double as success toasts after dialog actions.
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const lastMessage = useRef(statusMessage);
  useEffect(() => {
    if (statusMessage && statusMessage !== lastMessage.current) setToastMessage(statusMessage);
    lastMessage.current = statusMessage;
  }, [statusMessage]);

  // A deleted draft has nothing left to show — return to the list it came from.
  const hadInvoice = useRef(Boolean(invoice));
  useEffect(() => {
    if (hadInvoice.current && !invoice) navigate(listPath, { replace: true });
    hadInvoice.current = Boolean(invoice);
  }, [invoice, listPath, navigate]);

  if (!invoice) {
    return (
      <div className="product-shell-page--full-width invoice-detail" aria-label="Invoice not found">
        <div className="invoice-detail__not-found">
          <Typography variant="h2" as="h1" mb={1}>
            Invoice not found
          </Typography>
          <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
            This invoice may have been deleted, or the link is out of date.
          </Typography>
        </div>
      </div>
    );
  }

  const document = buildInvoiceDocument(invoice);
  const summary = getInvoiceStatusSummary(invoice);

  return (
    <div className="product-shell-page--full-width invoice-detail" aria-label={`Invoice ${invoice.number}`}>
      <div className="invoices-page__live" aria-live="polite">{statusMessage}</div>

      <InvoiceDetailHeader
        invoice={invoice}
        summary={summary}
        onAction={handleAction}
        breadcrumbs={<PageBreadcrumbs items={invoiceBreadcrumbs} />}
        pager={
          index >= 0 ? (
            <InvoiceDetailPager
              position={index + 1}
              total={siblings.length}
              listLabel={listLabel}
              previous={siblings[index - 1]}
              next={siblings[index + 1]}
              onOpen={openInvoice}
            />
          ) : null
        }
      />

      <div className="invoice-detail__layout">
        <div className="invoice-detail__main">
          <InvoiceDetailSummary invoice={invoice} summary={summary} />
          <InvoiceDetailModernDocument invoice={invoice} document={document} summary={summary} />
        </div>
        <InvoiceDetailModernRail invoice={invoice} document={document} onAction={handleAction} />
      </div>

      <InvoiceActionDialogs invoices={invoices} />
      <Toast
        open={toastMessage !== null}
        variant="success"
        onDismiss={() => setToastMessage(null)}
        timeout={5000}
      >
        {toastMessage ?? ""}
      </Toast>
    </div>
  );
}
