import { useMemo, useState, type FormEvent } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Textbox from "carbon-react/lib/components/textbox";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import Link from "carbon-react/lib/components/link";
import { formatInvoiceGbp, type InvoiceListItem } from "../../data/invoicesPageData";
import { buildInvoiceDocument } from "../../data/invoiceDetailData";
import InvoiceDocumentView from "../invoice-document/InvoiceDocumentView";
import {
  useInvoiceWorkspace,
  type InvoiceDialogType,
} from "./InvoiceWorkspaceContext";

const SHARE_LINK = "https://invoices.sage.com/pay/rose-and-rye";

type InvoiceActionDialogsProps = {
  invoices: InvoiceListItem[];
};

export default function InvoiceActionDialogs({ invoices }: InvoiceActionDialogsProps) {
  const {
    dialog,
    closeDialog,
    getInvoice,
    convertDraft,
    markAsSent,
    voidInvoice,
    deleteDraft,
    recordPayment,
    unallocatePayment,
    announce,
  } = useInvoiceWorkspace();

  if (!dialog) return null;

  const invoice = dialog.invoiceId ? getInvoice(dialog.invoiceId) : undefined;

  return (
    <InvoiceDialogBody
      type={dialog.type}
      invoice={invoice}
      invoices={invoices}
      onClose={closeDialog}
      onConvert={() => {
        if (invoice) convertDraft(invoice.id);
        closeDialog();
      }}
      onMarkSent={() => {
        if (invoice) markAsSent(invoice.id);
        closeDialog();
      }}
      onVoid={(reason) => {
        if (invoice) voidInvoice(invoice.id, reason);
        closeDialog();
      }}
      onDelete={() => {
        if (invoice) deleteDraft(invoice.id);
        closeDialog();
      }}
      onRecordPayment={(amount) => {
        if (invoice) recordPayment(invoice.id, amount);
        closeDialog();
      }}
      onUnallocate={() => {
        if (invoice) unallocatePayment(invoice.id);
        closeDialog();
      }}
      onAnnounce={announce}
    />
  );
}

type DialogBodyProps = {
  type: InvoiceDialogType;
  invoice?: InvoiceListItem;
  invoices: InvoiceListItem[];
  onClose: () => void;
  onConvert: () => void;
  onMarkSent: () => void;
  onVoid: (reason: string) => void;
  onDelete: () => void;
  onRecordPayment: (amount: number) => void;
  onUnallocate: () => void;
  onAnnounce: (message: string) => void;
};

function InvoiceDialogBody({
  type,
  invoice,
  invoices,
  onClose,
  onConvert,
  onMarkSent,
  onVoid,
  onDelete,
  onRecordPayment,
  onUnallocate,
  onAnnounce,
}: DialogBodyProps) {
  const [reason, setReason] = useState("");
  const [paymentAmount, setPaymentAmount] = useState(
    invoice ? String(invoice.outstandingGbp.toFixed(2)) : "",
  );
  const [paymentError, setPaymentError] = useState("");
  const [creditCustomer, setCreditCustomer] = useState(invoices[0]?.customer ?? "");
  const [creditAmount, setCreditAmount] = useState("120.00");
  const [copied, setCopied] = useState(false);

  const document = useMemo(
    () => (invoice ? buildInvoiceDocument(invoice) : undefined),
    [invoice],
  );

  const confirm = (message: string) => {
    onAnnounce(message);
    onClose();
  };

  if (type === "email" && invoice) {
    return (
      <Dialog open size="medium" title={`Email ${invoice.number}`} onCancel={onClose}>
        <Typography variant="p" as="p">
          Send this invoice to {invoice.customer} at {invoice.customerEmail}.
        </Typography>
        <Textarea
          label="Message"
          value={`Please find invoice ${invoice.number} for ${formatInvoiceGbp(invoice.totalGbp)} attached.`}
          rows={4}
          onChange={() => undefined}
        />
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext
            variantType="primary"
            onClick={() => confirm(`Invoice ${invoice.number} emailed to ${invoice.customerEmail}.`)}
          >
            Send email
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "reminder" && invoice) {
    return (
      <Dialog open size="medium" title="Send reminder" onCancel={onClose}>
        <Typography variant="p" as="p">
          Remind {invoice.customer} that {invoice.number} still has {formatInvoiceGbp(invoice.outstandingGbp)} outstanding.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext
            variantType="primary"
            onClick={() => confirm(`Reminder sent to ${invoice.customerEmail}.`)}
          >
            Send reminder
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "share-link" && invoice) {
    const link = `${SHARE_LINK}/${invoice.number.toLowerCase()}`;
    return (
      <Dialog open size="medium" title="Manage invoice link" onCancel={onClose}>
        <Textbox label="Share link" value={link} readOnly onChange={() => undefined} />
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Close</ButtonNext>
          <ButtonNext
            variantType="primary"
            onClick={() => {
              void navigator.clipboard?.writeText(link);
              setCopied(true);
              onAnnounce("Invoice link copied.");
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "print" && invoice && document) {
    return (
      <Dialog open size="large" title={`Print preview · ${invoice.number}`} onCancel={onClose}>
        <div className="invoice-dialog__preview">
          <InvoiceDocumentView invoice={document} />
        </div>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="primary" onClick={() => confirm(`Print preview opened for ${invoice.number}.`)}>
            Close
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "download" && invoice) {
    return (
      <Dialog open size="small" title="Download PDF" onCancel={onClose}>
        <Typography variant="p" as="p">
          PROTOTYPE: a PDF for {invoice.number} would download now.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="primary" onClick={() => confirm(`${invoice.number}.pdf download started.`)}>
            Download
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "void" && invoice) {
    return (
      <Dialog open size="medium" title={`Void ${invoice.number}`} onCancel={onClose}>
        <Typography variant="p" as="p">
          Voiding removes this invoice from outstanding. You can add an optional reason.
        </Typography>
        <Textarea label="Reason (optional)" value={reason} rows={3} onChange={(event) => setReason(event.target.value)} />
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={() => onVoid(reason)}>
            Void invoice
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "delete" && invoice) {
    return (
      <Dialog open size="small" title={`Delete ${invoice.number}`} onCancel={onClose}>
        <Typography variant="p" as="p">
          This draft will be removed from the list. This cannot be undone in the prototype.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={onDelete}>Delete</ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "convert" && invoice) {
    return (
      <Dialog open size="small" title="Convert draft" onCancel={onClose}>
        <Typography variant="p" as="p">
          Convert {invoice.number} to an issued invoice? It will move to Outstanding.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={onConvert}>Convert invoice</ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "mark-as-sent" && invoice) {
    return (
      <Dialog open size="small" title="Mark as sent" onCancel={onClose}>
        <Typography variant="p" as="p">
          Mark {invoice.number} as sent to {invoice.customer}? It will move to Outstanding.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={onMarkSent}>Mark as sent</ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "record-payment" && invoice) {
    const submit = (event?: FormEvent) => {
      event?.preventDefault();
      const amount = Number(paymentAmount.replace(/[£,\s]/g, ""));
      if (!Number.isFinite(amount) || amount <= 0) {
        setPaymentError("Enter an amount greater than £0.00.");
        return;
      }
      if (amount > invoice.outstandingGbp) {
        setPaymentError(`Enter no more than ${formatInvoiceGbp(invoice.outstandingGbp)}.`);
        return;
      }
      setPaymentError("");
      onRecordPayment(amount);
    };
    return (
      <Dialog open size="medium" title={`Record payment · ${invoice.number}`} onCancel={onClose}>
        <form onSubmit={submit} noValidate>
          <Typography variant="p" as="p">
            Outstanding {formatInvoiceGbp(invoice.outstandingGbp)}.
          </Typography>
          <Textbox
            label="Amount received"
            value={paymentAmount}
            error={paymentError || undefined}
            onChange={(event) => {
              setPaymentAmount(event.target.value);
              setPaymentError("");
            }}
          />
          <div className="invoice-dialog__footer">
            <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
            <ButtonNext variantType="primary" type="submit">Record payment</ButtonNext>
          </div>
        </form>
      </Dialog>
    );
  }

  if (type === "unallocate" && invoice) {
    return (
      <Dialog open size="small" title="Unallocate payment" onCancel={onClose}>
        <Typography variant="p" as="p">
          Remove allocated payments from {invoice.number} and return it to outstanding.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={onUnallocate}>Unallocate</ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "send-receipt" && invoice) {
    return (
      <Dialog open size="medium" title="Send payment receipt" onCancel={onClose}>
        <Typography variant="p" as="p">
          Email a receipt for {invoice.number} to {invoice.customerEmail}.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext
            variantType="primary"
            onClick={() => confirm(`Payment receipt sent to ${invoice.customerEmail}.`)}
          >
            Send receipt
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "compare-versions" && invoice && document) {
    const previous = {
      ...document,
      invoiceNumber: invoice.number,
      notes: "Previous version — delivery window still to confirm.",
    };
    return (
      <Dialog open size="large" title={`Compare versions · ${invoice.number}`} onCancel={onClose}>
        <div className="invoice-dialog__compare">
          <section>
            <Typography variant="strong" as="h3" mb={1}>Previous</Typography>
            <InvoiceDocumentView invoice={previous} />
          </section>
          <section>
            <Typography variant="strong" as="h3" mb={1}>Current</Typography>
            <InvoiceDocumentView invoice={document} />
          </section>
        </div>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="primary" onClick={onClose}>Close</ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "import") {
    return (
      <Dialog open size="medium" title="Import invoices" onCancel={onClose}>
        <Typography variant="p" as="p">
          PROTOTYPE: choose a spreadsheet to import. Drafts would appear in the Drafts tab.
        </Typography>
        <input type="file" aria-label="Invoice spreadsheet" accept=".csv,.xlsx" />
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={() => confirm("Imported 12 invoices as drafts.")}>
            Import
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "export") {
    return (
      <Dialog open size="small" title="Export invoices" onCancel={onClose}>
        <Typography variant="p" as="p">
          PROTOTYPE: a spreadsheet of the current list would download now.
        </Typography>
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={() => confirm("Invoice export started.")}>
            Export
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  if (type === "credit-note") {
    return (
      <Dialog open size="medium" title="Create credit note" onCancel={onClose}>
        <Textbox
          label="Customer"
          value={creditCustomer}
          onChange={(event) => setCreditCustomer(event.target.value)}
        />
        <Textbox
          label="Amount"
          value={creditAmount}
          onChange={(event) => setCreditAmount(event.target.value)}
        />
        <div className="invoice-dialog__footer">
          <ButtonNext variantType="secondary" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext
            variantType="primary"
            onClick={() => confirm(`Credit note CN-1042 created for ${creditCustomer}.`)}
          >
            Create credit note
          </ButtonNext>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog open size="small" title="Invoice action" onCancel={onClose}>
      <Typography variant="p" as="p">This action is not available for the selected invoice.</Typography>
      <Link onClick={onClose}>Close</Link>
    </Dialog>
  );
}
