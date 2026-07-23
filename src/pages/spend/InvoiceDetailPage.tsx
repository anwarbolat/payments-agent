import { useNavigate, useParams } from "react-router-dom";
import type { MouseEvent } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import {
  IconArrowLeft,
  IconCopy,
  IconDownload,
  IconLink,
  IconMailCheck,
  IconPencil,
  IconPrinter,
  IconSend,
  IconSparkles,
  IconTrash,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import InvoiceDocumentView from "../../components/invoice-document/InvoiceDocumentView";
import InvoiceDocumentAttachmentFooter from "../../components/invoice-document/InvoiceDocumentAttachmentFooter";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { getInvoiceDocument } from "../../data/invoiceDetailData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import "./invoice-detail.css";

const INVOICES_LIST_PATH = `${PRODUCT_SHELL_ROUTES.invoices}?tab=drafts`;
const BACK_ICON_SIZE = 14;
const ACTION_ICON_SIZE = 16;

/**
 * Carbon types ActionPopoverItem children as `string`. Runtime still accepts
 * React nodes — same Tabler + ShellIcon pattern as the product shell / Agent Hub.
 */
function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="invoice-detail-page__menu-item">
      <ShellIcon icon={icon} size={ACTION_ICON_SIZE} />
      {label}
    </span>
  ) as unknown as string;
}

/**
 * Full-page invoice detail — same document template as the Copilot canvas,
 * presented as a dedicated Sales screen (not a modal or side panel).
 */
export default function InvoiceDetailPage() {
  const { invoiceId = "" } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const { startAgentHubTask } = useAskSageCopilot();
  const invoice = getInvoiceDocument(invoiceId);

  // Carbon Link can render as <a> or <button>, so the handler must accept both.
  const goToInvoices = (
    event: MouseEvent<HTMLAnchorElement> | MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    navigate(INVOICES_LIST_PATH);
  };

  const handleAskCopilot = () => {
    if (!invoice) {
      return;
    }

    // Same path as Business feed tasks: seed chat + open invoice canvas, then
    // navigate to Business feed (queued while that route isn’t active yet).
    startAgentHubTask(
      {
        id: `invoice-detail-${invoice.invoiceNumber}`,
        title: `Draft sales invoice ${invoice.invoiceNumber}`,
        timestamp: formatClockTime(9, 40),
        lastMessage: `Draft for ${invoice.billTo.name} — total ${invoice.total}.`,
        status: "completed",
        workflowPrompt: `Help me with draft sales invoice ${invoice.invoiceNumber}`,
        seededWorkflowId: "draft-invoice-si-2851",
      },
      { returnPath: `${PRODUCT_SHELL_ROUTES.invoices}/${invoice.invoiceNumber}` },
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

  return (
    <div className="invoice-detail-page" aria-label={`Invoice ${invoice.invoiceNumber}`}>
      <header className="invoice-detail-page__header">
        <div className="invoice-detail-page__heading">
          <Link
            href={INVOICES_LIST_PATH}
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
            <h1 className="invoice-detail-page__title">Draft sales invoice</h1>
          </div>
        </div>

        <div className="invoice-detail-page__actions">
          {/* PROTOTYPE: actions are layout-only — wire to real flows later */}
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
          <ButtonNext variant="default" variantType="subtle" size="medium">
            <span className="invoice-detail-page__action-label">
              <ShellIcon icon={IconPencil} size={ACTION_ICON_SIZE} />
              Edit
            </span>
          </ButtonNext>
          <ButtonNext variantType="primary" size="medium">
            <span className="invoice-detail-page__action-label">
              <ShellIcon icon={IconSend} size={ACTION_ICON_SIZE} />
              Send
            </span>
          </ButtonNext>
          <span className="invoice-detail-page__more">
            <ActionPopover aria-label="More invoice actions">
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconDownload, "Download PDF")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconPrinter, "Print")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconCopy, "Duplicate")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconMailCheck, "Mark as sent")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconLink, "Copy link")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconTrash, "Delete")}
              </ActionPopoverItem>
            </ActionPopover>
          </span>
        </div>
      </header>

      <div className="invoice-detail-page__body">
        <div className="invoice-detail-page__document">
          <InvoiceDocumentView
            invoice={invoice}
            linesFooter={
              <InvoiceDocumentAttachmentFooter invoiceNumber={invoice.invoiceNumber} />
            }
          />
        </div>
      </div>
    </div>
  );
}
