import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { MouseEvent } from "react";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconArrowLeft, IconSparkles } from "@tabler/icons-react";
import InvoiceDocumentView from "../../components/invoice-document/InvoiceDocumentView";
import InvoiceDocumentAttachmentFooter from "../../components/invoice-document/InvoiceDocumentAttachmentFooter";
import InvoiceActivityPanel from "../../components/invoices/InvoiceActivityPanel";
import InvoiceActionDialogs from "../../components/invoices/InvoiceActionDialogs";
import { InvoiceHeaderActions } from "../../components/invoices/InvoiceRowActions";
import { InvoiceOverview } from "../../components/invoices/InvoiceSplitPreview";
import { useInvoiceWorkspace } from "../../components/invoices/InvoiceWorkspaceContext";
import { useInvoiceActionHandler } from "../../components/invoices/useInvoiceActionHandler";
import ProductPageTabs from "../../components/product-tabs/ProductPageTabs";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { buildInvoiceDocument } from "../../data/invoiceDetailData";
import { INVOICE_LIFECYCLE_LABELS } from "../../data/invoicesPageData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { useState } from "react";
import "./invoice-detail.css";
import "./invoices.css";

const BACK_ICON_SIZE = 14;
const ACTION_ICON_SIZE = 16;
const DETAIL_TABS = [
  { id: "overview", label: "Overview", panelId: "invoice-detail-overview" },
  { id: "activity", label: "Activity", panelId: "invoice-detail-activity" },
] as const;

export default function InvoiceDetailPage() {
  const { invoiceId = "" } = useParams<{ invoiceId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { startAgentHubTask } = useAskSageCopilot();
  const { invoices, getInvoice, statusMessage } = useInvoiceWorkspace();
  const invoice = getInvoice(invoiceId);
  const tabFromList = searchParams.get("tab");
  const [previewTab, setPreviewTab] = useState<"overview" | "activity">("overview");
  const handleAction = useInvoiceActionHandler();

  const listPath = `${PRODUCT_SHELL_ROUTES.invoices}?tab=${tabFromList ?? invoice?.status ?? "outstanding"}`;

  const goToInvoices = (
    event: MouseEvent<HTMLAnchorElement> | MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    navigate(listPath);
  };

  const handleAskCopilot = () => {
    if (!invoice) return;
    startAgentHubTask(
      {
        id: `invoice-detail-${invoice.number}`,
        title: `Sales invoice ${invoice.number}`,
        timestamp: formatClockTime(9, 40),
        lastMessage: `${INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus]} for ${invoice.customer}.`,
        status: "completed",
        workflowPrompt: `Help me with sales invoice ${invoice.number}`,
        seededWorkflowId: invoice.id === "draft-1" ? "draft-invoice-si-2851" : undefined,
      },
      { returnPath: `${PRODUCT_SHELL_ROUTES.invoices}/${invoice.id}` },
    );
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };

  if (!invoice) {
    return (
      <div className="invoice-detail-page" aria-label="Invoice not found">
        <header className="invoice-detail-page__header">
          <div className="invoice-detail-page__heading">
            <Link
              href={PRODUCT_SHELL_ROUTES.invoices}
              onClick={(event) => {
                event.preventDefault();
                navigate(PRODUCT_SHELL_ROUTES.invoices);
              }}
              className="invoice-detail-page__back"
              underline="never"
            >
              <span className="invoice-detail-page__back-inner">
                <ShellIcon icon={IconArrowLeft} size={BACK_ICON_SIZE} />
                Back to Invoices
              </span>
            </Link>
          </div>
        </header>
        <div className="invoice-detail-page__empty">
          <Typography variant="h2" as="h1" mb={1}>
            Invoice not found
          </Typography>
          <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
            There’s no detail view for {invoiceId || "this invoice"} in the prototype yet.
          </Typography>
        </div>
      </div>
    );
  }

  const document = buildInvoiceDocument(invoice);

  return (
    <div className="invoice-detail-page" aria-label={`Invoice ${invoice.number}`}>
      <div className="invoices-page__live" aria-live="polite">{statusMessage}</div>
      <header className="invoice-detail-page__header">
        <div className="invoice-detail-page__heading">
          <Link
            href={listPath}
            onClick={goToInvoices}
            className="invoice-detail-page__back"
            underline="never"
          >
            <span className="invoice-detail-page__back-inner">
              <ShellIcon icon={IconArrowLeft} size={BACK_ICON_SIZE} />
              Back to Invoices
            </span>
          </Link>
          <div className="invoice-detail-page__title-row">
            <h1 className="invoice-detail-page__title">{invoice.number}</h1>
            <span className="invoice-split__status">
              {INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus]}
            </span>
          </div>
        </div>

        <div className="invoice-detail-page__actions">
          <ButtonNext
            variant="default"
            variantType="subtle"
            size="medium"
            onClick={handleAskCopilot}
          >
            <span className="invoice-detail-page__action-label">
              <ShellIcon icon={IconSparkles} size={ACTION_ICON_SIZE} />
              Ask Copilot
            </span>
          </ButtonNext>
          <InvoiceHeaderActions invoice={invoice} onAction={handleAction} includeExpand={false} />
        </div>
      </header>

      <div className="invoice-detail-page__body">
        <div className="invoice-detail-page__document">
          <ProductPageTabs
            ariaLabel="Invoice"
            selectedTabId={previewTab}
            onTabChange={(id) => setPreviewTab(id)}
            tabs={DETAIL_TABS}
            variant="underline"
          >
            {previewTab === "overview" ? (
              <div id="invoice-detail-overview" role="tabpanel">
                <InvoiceOverview invoice={invoice} />
                <InvoiceDocumentView
                  invoice={document}
                  linesFooter={
                    <InvoiceDocumentAttachmentFooter invoiceNumber={invoice.number} />
                  }
                />
              </div>
            ) : (
              <div id="invoice-detail-activity" role="tabpanel">
                <InvoiceActivityPanel
                  invoice={invoice}
                  onCompareVersions={() => handleAction("compare-versions", invoice)}
                />
              </div>
            )}
          </ProductPageTabs>
        </div>
      </div>
      <InvoiceActionDialogs invoices={invoices} />
    </div>
  );
}
