import { useEffect, useRef, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  FlatTable, FlatTableBody, FlatTableCell, FlatTableHead,
  FlatTableHeader, FlatTableRow, FlatTableRowHeader,
} from "carbon-react/lib/components/flat-table";
import {
  OVERDUE_CHASE_CUSTOMERS, OVERDUE_CHASE_TOTAL,
} from "../../data/overdueInvoicesChaseData";
import { formatDDMMMYYYY, mockDaysAgo } from "../../utils/mockDates";
import { SEND_THREE_PAYMENT_REMINDERS_LABEL } from "./constants";
import "./payment-reminder-response.css";
import "./overdue-chase-response.css";

export default function OverdueChaseResponse({ onSend }: { onSend: (message: string) => void }) {
  const [sendRequested, setSendRequested] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { headingRef.current?.focus(); }, []);

  return (
    <div className="payment-reminders overdue-chase">
      <article className="payment-reminders__response" aria-live="polite">
        <h2 ref={headingRef} tabIndex={-1}>You have 3 overdue sales invoices</h2>
        <p>Outstanding balance: <strong>{OVERDUE_CHASE_TOTAL}</strong>. Sorted by amount, then days overdue.</p>
        <p className="payment-reminders__scroll-hint">Scroll the table horizontally to see all columns.</p>
        <div className="payment-reminders__table-wrap overdue-chase__table" role="region" aria-label="Overdue sales invoices, scroll horizontally for all columns" tabIndex={0}>
          <FlatTable caption="Three overdue sales invoices" size="small" overflowX="auto">
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Customer</FlatTableHeader>
                <FlatTableHeader>Invoice number</FlatTableHeader>
                <FlatTableHeader>Due date</FlatTableHeader>
                <FlatTableHeader align="right">Amount</FlatTableHeader>
                <FlatTableHeader>Actions</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {OVERDUE_CHASE_CUSTOMERS.map((invoice) => (
                <FlatTableRow key={invoice.invoiceId}>
                  <FlatTableRowHeader>{invoice.customer}</FlatTableRowHeader>
                  <FlatTableCell>{invoice.invoiceId}</FlatTableCell>
                  <FlatTableCell>{formatDDMMMYYYY(mockDaysAgo(invoice.daysOverdue))}<span className="overdue-chase__days">{invoice.daysOverdue} days overdue</span></FlatTableCell>
                  <FlatTableCell align="right">{invoice.outstanding}</FlatTableCell>
                  <FlatTableCell>
                    <ButtonNext variantType="secondary" size="small" disabled={sendRequested} onClick={() => onSend(`Chase invoice ${invoice.invoiceId}`)} aria-label={`Draft chase email for ${invoice.customer}, invoice ${invoice.invoiceId}`}>
                      Draft chase email
                    </ButtonNext>
                  </FlatTableCell>
                </FlatTableRow>
              ))}
            </FlatTableBody>
          </FlatTable>
        </div>
        <div className="payment-reminders__actions">
          <ButtonNext variantType="primary" disabled={sendRequested} onClick={() => { setSendRequested(true); onSend(SEND_THREE_PAYMENT_REMINDERS_LABEL); }}>
            {SEND_THREE_PAYMENT_REMINDERS_LABEL}
          </ButtonNext>
        </div>
      </article>
    </div>
  );
}
