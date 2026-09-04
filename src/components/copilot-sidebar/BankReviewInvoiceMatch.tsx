import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
  FlatTableCheckbox,
} from "carbon-react/lib/components/flat-table";
import {
  formatBankAmount,
  joinInvoiceIds,
  type BankReviewInvoiceMatch as BankReviewInvoiceMatchData,
} from "../../data/bankReviewWorkflowData";

type BankReviewInvoiceMatchProps = {
  match: BankReviewInvoiceMatchData;
  /** Sends the allocation back into the chat, which advances the conversation */
  onSendPrompt: (message: string) => void;
};

/**
 * Outstanding invoices the user ticks to explain an unallocated receipt.
 * Confirming sends a message into the chat, so the canvas drives the conversation.
 */
export function BankReviewInvoiceMatch({ match, onSendPrompt }: BankReviewInvoiceMatchProps) {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());

  const selectedInvoices = match.invoices.filter((invoice) => selectedIds.has(invoice.id));
  const selectedValue = selectedInvoices.reduce(
    (total, invoice) => total + invoice.amountValue,
    0,
  );
  const remainingValue = Math.round((match.targetAmountValue - selectedValue) * 100) / 100;
  const hasSelection = selectedInvoices.length > 0;

  const toggleInvoice = (invoiceId: string, checked: boolean) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (checked) {
        next.add(invoiceId);
      } else {
        next.delete(invoiceId);
      }
      return next;
    });
  };

  const balanceMessage = !hasSelection
    ? `Select the invoices this ${match.targetAmount} settles.`
    : remainingValue === 0
      ? `Selected invoices come to ${formatBankAmount(selectedValue)} — an exact match for the receipt.`
      : remainingValue > 0
        ? `Selected invoices come to ${formatBankAmount(selectedValue)}, leaving ${formatBankAmount(remainingValue)} to hold on account.`
        : `Selected invoices come to ${formatBankAmount(selectedValue)}, which is ${formatBankAmount(Math.abs(remainingValue))} more than the receipt.`;

  return (
    <section className="sage-copilot-bank-review__lines sage-copilot-bank-review__match" aria-label={match.caption}>
      <div className="sage-copilot-invoice-selection-labels">
        {match.invoices.map((invoice) => (
          <span key={invoice.id} id={`select-bank-invoice-${invoice.id}-label`}>
            Select invoice {invoice.id} for {formatBankAmount(invoice.amountValue)}
          </span>
        ))}
      </div>

      <div className="sage-copilot-bank-review__table-block sage-copilot-bank-review__table-block--invoices">
        <FlatTable caption={match.caption} colorTheme="transparent-base" size="medium">
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader>&nbsp;</FlatTableHeader>
              <FlatTableHeader>Invoice</FlatTableHeader>
              <FlatTableHeader>Issued</FlatTableHeader>
              <FlatTableHeader>Reference</FlatTableHeader>
              <FlatTableHeader>Status</FlatTableHeader>
              <FlatTableHeader align="right">Outstanding</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {match.invoices.map((invoice) => (
              <FlatTableRow key={invoice.id}>
                <FlatTableCheckbox
                  as="td"
                  checked={selectedIds.has(invoice.id)}
                  onChange={(event) => toggleInvoice(invoice.id, event.target.checked)}
                  ariaLabelledBy={`select-bank-invoice-${invoice.id}-label`}
                  id={`select-bank-invoice-${invoice.id}`}
                />
                <FlatTableCell>{invoice.id}</FlatTableCell>
                <FlatTableCell>{invoice.issuedDate}</FlatTableCell>
                <FlatTableCell>{invoice.reference}</FlatTableCell>
                <FlatTableCell>{invoice.status}</FlatTableCell>
                <FlatTableCell align="right">
                  {formatBankAmount(invoice.amountValue)}
                </FlatTableCell>
              </FlatTableRow>
            ))}
          </FlatTableBody>
        </FlatTable>
      </div>

      <footer className="sage-copilot-bank-review__match-footer">
        <Typography
          className="sage-copilot-bank-review__match-balance"
          variant="small"
          as="p"
          mb={0}
          aria-live="polite"
        >
          {balanceMessage}
        </Typography>
        <ButtonNext
          variantType="primary"
          size="medium"
          disabled={!hasSelection}
          onClick={() =>
            onSendPrompt(
              `Allocate the ${match.targetAmount} from ${match.customerName} to ${joinInvoiceIds(
                selectedInvoices.map((invoice) => invoice.id),
              )}`,
            )
          }
        >
          {match.confirmLabel}
        </ButtonNext>
      </footer>
    </section>
  );
}
