import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import {
  formatDaysAgo,
  formatPence,
  type CustomerInvoice,
} from "../../../../data/customerDetailData";

type CustomerInvoicesTableProps = {
  caption: string;
  invoices: readonly CustomerInvoice[];
  hiddenColumnIds?: ReadonlySet<string>;
  onOpenInvoice: (path: string) => void;
};

function showColumn(id: string, hidden?: ReadonlySet<string>) {
  return !hidden?.has(id);
}

function InvoiceStatus({ invoice }: { invoice: CustomerInvoice }) {
  if (invoice.status === "overdue" && invoice.daysOverdue) {
    return (
      <span className="customer-ledger__status--overdue">
        {invoice.daysOverdue} {invoice.daysOverdue === 1 ? "day" : "days"} overdue
      </span>
    );
  }
  if (invoice.status === "paid" && invoice.paidDaysAgo !== undefined) {
    return (
      <span className="list-page-table__stacked">
        <span>{invoice.statusLabel}</span>
        <span className="list-page-table__secondary">{formatDaysAgo(invoice.paidDaysAgo)}</span>
      </span>
    );
  }
  return <>{invoice.statusLabel}</>;
}

/** Carbon FlatTable with the same chrome as the Customers and Invoices lists. */
export default function CustomerInvoicesTable({
  caption,
  invoices,
  hiddenColumnIds,
  onOpenInvoice,
}: CustomerInvoicesTableProps) {
  return (
    <div className="list-page-table customer-ledger__table">
      <FlatTable
        caption={caption}
        colorTheme="transparent-base"
        size="medium"
        hasOuterVerticalBorders={false}
        bottomBorderRadius="borderRadius000"
      >
        <FlatTableHead>
          <FlatTableRow>
            {showColumn("invoice", hiddenColumnIds) ? (
              <FlatTableHeader>Invoice</FlatTableHeader>
            ) : null}
            {showColumn("issued", hiddenColumnIds) ? (
              <FlatTableHeader>Issued</FlatTableHeader>
            ) : null}
            {showColumn("due", hiddenColumnIds) ? (
              <FlatTableHeader>Due</FlatTableHeader>
            ) : null}
            {showColumn("status", hiddenColumnIds) ? (
              <FlatTableHeader>Status</FlatTableHeader>
            ) : null}
            {showColumn("total", hiddenColumnIds) ? (
              <FlatTableHeader align="right">Total</FlatTableHeader>
            ) : null}
            {showColumn("outstanding", hiddenColumnIds) ? (
              <FlatTableHeader align="right">Outstanding</FlatTableHeader>
            ) : null}
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {invoices.map((invoice) => {
            const detailPath = invoice.detailPath;
            return (
              <FlatTableRow
                key={invoice.id}
                data-element={detailPath ? "list-page-row-clickable" : "list-page-row"}
                onClick={detailPath ? () => onOpenInvoice(detailPath) : undefined}
              >
                {showColumn("invoice", hiddenColumnIds) ? (
                  <FlatTableCell>
                    <span className="customer-ledger__number">{invoice.number}</span>
                  </FlatTableCell>
                ) : null}
                {showColumn("issued", hiddenColumnIds) ? (
                  <FlatTableCell>{formatDaysAgo(invoice.issuedDaysAgo)}</FlatTableCell>
                ) : null}
                {showColumn("due", hiddenColumnIds) ? (
                  <FlatTableCell>{formatDaysAgo(invoice.dueDaysAgo)}</FlatTableCell>
                ) : null}
                {showColumn("status", hiddenColumnIds) ? (
                  <FlatTableCell>
                    <InvoiceStatus invoice={invoice} />
                  </FlatTableCell>
                ) : null}
                {showColumn("total", hiddenColumnIds) ? (
                  <FlatTableCell align="right">
                    <span className="list-page-table__amount">{formatPence(invoice.totalPence)}</span>
                  </FlatTableCell>
                ) : null}
                {showColumn("outstanding", hiddenColumnIds) ? (
                  <FlatTableCell align="right">
                    <span
                      className={
                        invoice.outstandingPence === 0
                          ? "list-page-table__amount customer-ledger__amount--settled"
                          : "list-page-table__amount"
                      }
                    >
                      {formatPence(invoice.outstandingPence)}
                    </span>
                  </FlatTableCell>
                ) : null}
              </FlatTableRow>
            );
          })}
        </FlatTableBody>
      </FlatTable>
    </div>
  );
}
