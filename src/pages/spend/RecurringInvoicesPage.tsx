import { Link } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import { IconArrowLeft } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import {
  RECURRING_INVOICE_LIST,
  RECURRING_INVOICES_PAGE,
} from "../../data/recurringInvoicesPageData";
import { formatInvoiceGbp } from "../../data/invoicesPageData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import "../../components/list-page/list-page.css";
import "./invoices.css";

export default function RecurringInvoicesPage() {
  return (
    <div className="product-shell-page--full-width invoices-page" aria-label="Recurring invoices">
      {/* Same stacked back-link + heading pattern as VAT Returns / product-shell pages. */}
      <Link to={PRODUCT_SHELL_ROUTES.invoices} className="product-shell-page__back-link">
        <ShellIcon icon={IconArrowLeft} size={13} />
        Back to Invoices
      </Link>
      <header className="invoices-page__header">
        <div className="invoices-page__heading">
          <p className="product-shell-page__eyebrow">{RECURRING_INVOICES_PAGE.sectionLabel}</p>
          <h1 className="invoices-page__title">{RECURRING_INVOICES_PAGE.title}</h1>
        </div>
        <ButtonNext variantType="primary" size="medium">
          {RECURRING_INVOICES_PAGE.createLabel}
        </ButtonNext>
      </header>

      <div className="list-page-table">
        <FlatTable caption="Recurring invoices" colorTheme="transparent-base" size="medium">
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader>Customer</FlatTableHeader>
              <FlatTableHeader>Description</FlatTableHeader>
              <FlatTableHeader>Frequency</FlatTableHeader>
              <FlatTableHeader>Next invoice</FlatTableHeader>
              <FlatTableHeader>Status</FlatTableHeader>
              <FlatTableHeader align="right">Amount</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {RECURRING_INVOICE_LIST.map((item) => (
              <FlatTableRow key={item.id}>
                <FlatTableCell>{item.customer}</FlatTableCell>
                <FlatTableCell>{item.description}</FlatTableCell>
                <FlatTableCell>{item.frequency}</FlatTableCell>
                <FlatTableCell>{item.nextDate}</FlatTableCell>
                <FlatTableCell>{item.status}</FlatTableCell>
                <FlatTableCell align="right">
                  <span className="list-page-table__amount">{formatInvoiceGbp(item.amountGbp)}</span>
                </FlatTableCell>
              </FlatTableRow>
            ))}
          </FlatTableBody>
        </FlatTable>
      </div>
    </div>
  );
}
