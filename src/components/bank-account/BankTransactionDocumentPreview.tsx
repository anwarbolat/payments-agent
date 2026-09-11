import { useEffect, useId, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { IconFileInvoice, IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import {
  formatBankAmount,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import type { InvoiceDocument } from "../copilot-sidebar/types";
import InvoiceDocumentView from "../invoice-document/InvoiceDocumentView";
import ShellIcon from "../product-shell/ShellIcon";

type BankTransactionDocumentPreviewProps = {
  transaction: BankAccountTransaction;
  invoiceReference: string;
  onClose: () => void;
  onFindAnother: () => void;
};

const PREVIEW_CURRENCY_FORMATTER = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

function formatPreviewCurrency(value: number) {
  return PREVIEW_CURRENCY_FORMATTER.format(value);
}

function previewDueDate(issueDate: string) {
  const parsedDate = new Date(issueDate);
  if (Number.isNaN(parsedDate.getTime())) return issueDate;

  parsedDate.setDate(parsedDate.getDate() + 14);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

/** PROTOTYPE: the document the bank line was matched to, built from the line. */
function buildPreviewInvoice(
  transaction: BankAccountTransaction,
  invoiceReference: string,
  contactName: string,
): InvoiceDocument {
  const totalValue = Math.abs(transaction.amount);
  const netValue = Math.round((totalValue / 1.2) * 100) / 100;
  const vatValue = Math.round((totalValue - netValue) * 100) / 100;
  const isSalesInvoice = transaction.amount >= 0;
  const businessParty = {
    name: "Rose & Rye Bakery Ltd",
    addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
    email: "accounts@roseandrye.co.uk",
  };
  const contactParty = {
    name: contactName,
    addressLines: [],
  };

  return {
    invoiceNumber: invoiceReference,
    issueDate: transaction.date,
    dueDate: previewDueDate(transaction.date),
    status: "Paid",
    sentStatus: "Sent",
    paymentTermsLabel: "Net 14",
    paymentMethodLabel: "Bank transfer",
    from: isSalesInvoice ? businessParty : contactParty,
    billTo: isSalesInvoice ? contactParty : businessParty,
    lineItems: [
      {
        description: isSalesInvoice ? "Customer invoice" : transaction.merchantType,
        quantity: 1,
        unitPrice: formatPreviewCurrency(netValue),
        amount: formatPreviewCurrency(netValue),
        vatRate: "20%",
        vatAmount: formatPreviewCurrency(vatValue),
      },
    ],
    subtotal: formatPreviewCurrency(netValue),
    vatRate: "20%",
    vatAmount: formatPreviewCurrency(vatValue),
    total: formatPreviewCurrency(totalValue),
  };
}

/**
 * The matched record, opened from its reference in the row. A side panel rather
 * than a page, so the reader keeps their place in the feed.
 */
export default function BankTransactionDocumentPreview({
  transaction,
  invoiceReference,
  onClose,
  onFindAnother,
}: BankTransactionDocumentPreviewProps) {
  const titleId = useId();
  const subtitleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const recordType = transaction.amount >= 0 ? "Sales invoice" : "Purchase invoice";
  const contactName = transaction.contact ?? transaction.merchantName;
  const invoice = useMemo(
    () => buildPreviewInvoice(transaction, invoiceReference, contactName),
    [contactName, invoiceReference, transaction],
  );

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [onClose]);

  return createPortal(
    <TokensWrapper>
      <div
        className="bank-document-preview__overlay"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <aside
          ref={panelRef}
          className="bank-document-preview"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={subtitleId}
          tabIndex={-1}
        >
          <header className="bank-document-preview__header">
            <div className="bank-document-preview__heading">
              <h2 id={titleId}>Preview record</h2>
              <p id={subtitleId}>{invoiceReference} · {recordType}</p>
            </div>
            <button
              type="button"
              className="bank-document-preview__close"
              aria-label="Close preview"
              onClick={onClose}
            >
              <ShellIcon icon={IconX} size={24} />
            </button>
          </header>

          <section
            className="bank-document-preview__transaction"
            aria-label="Matched bank transaction"
          >
            <span className="bank-document-preview__transaction-icon" aria-hidden="true">
              <ShellIcon icon={IconFileInvoice} size={18} />
            </span>
            <div className="bank-document-preview__transaction-copy">
              <strong>{transaction.merchantName}</strong>
              <span>
                {transaction.description} · {transaction.sourceAccountName ?? "Bank account"}
              </span>
            </div>
            <div className="bank-document-preview__transaction-amount">
              <strong>{formatBankAmount(transaction.amount, { signed: true })}</strong>
              <span>
                {transaction.amount >= 0 ? "Received" : "Paid"} on {transaction.date}
              </span>
            </div>
          </section>

          <div className="bank-document-preview__body">
            <InvoiceDocumentView invoice={invoice} />
          </div>

          <footer className="bank-document-preview__footer">
            <ButtonNext
              type="button"
              variant="default"
              variantType="subtle"
              size="medium"
              onClick={onFindAnother}
            >
              Find another record
            </ButtonNext>
            <ButtonNext
              type="button"
              variantType="secondary"
              size="medium"
              onClick={onClose}
            >
              Close preview
            </ButtonNext>
          </footer>
        </aside>
      </div>
    </TokensWrapper>,
    document.body,
  );
}
