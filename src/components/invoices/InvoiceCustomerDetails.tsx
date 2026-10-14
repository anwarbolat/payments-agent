import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import Link from "carbon-react/lib/components/link";
import { getCustomerIdForInvoice } from "../../data/customerDetailData";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import InvoiceDetailRailRow from "./InvoiceDetailRailRow";

function Address({ lines }: { lines: string[] }) {
  return (
    <address className="invoice-detail-rail__address">
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </address>
  );
}

/** Who the invoice is for — links through to the Customer record when one exists. */
export default function InvoiceCustomerDetails({ invoice }: { invoice: InvoiceListItem }) {
  const navigate = useNavigate();
  const customerId = getCustomerIdForInvoice(invoice.customer);
  const customerPath = customerId ? `${PRODUCT_SHELL_ROUTES.customers}/${customerId}` : null;

  const openCustomer = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (!customerPath) return;
    event.preventDefault();
    navigate(customerPath);
  };

  return (
    <section className="invoice-detail-rail__section" aria-labelledby="invoice-customer-heading">
      <h2 id="invoice-customer-heading" className="invoice-detail-rail__heading">
        Customer
      </h2>
      <dl className="invoice-detail-rail__list">
        <InvoiceDetailRailRow label="Name">
          {customerPath ? (
            <Link href={customerPath} onClick={openCustomer}>
              {invoice.customer}
            </Link>
          ) : (
            invoice.customer
          )}
        </InvoiceDetailRailRow>
        <InvoiceDetailRailRow label="Email">
          <Link href={`mailto:${invoice.customerEmail}`}>{invoice.customerEmail}</Link>
        </InvoiceDetailRailRow>
        <InvoiceDetailRailRow label="Phone">
          <Link href={`tel:${invoice.customerPhone.replace(/\s+/g, "")}`}>
            {invoice.customerPhone}
          </Link>
        </InvoiceDetailRailRow>
        {invoice.shippingSameAsInvoice ? (
          <InvoiceDetailRailRow label="Billing and delivery address">
            <Address lines={invoice.addressLines} />
          </InvoiceDetailRailRow>
        ) : (
          <>
            <InvoiceDetailRailRow label="Billing address">
              <Address lines={invoice.addressLines} />
            </InvoiceDetailRailRow>
            <InvoiceDetailRailRow label="Delivery address">
              <Address lines={invoice.shippingAddressLines} />
            </InvoiceDetailRailRow>
          </>
        )}
      </dl>
    </section>
  );
}
