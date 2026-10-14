import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Toast from "carbon-react/lib/components/toast";
import Typography from "carbon-react/lib/components/typography";
import { getCustomerRecord, formatMonthYearDaysAgo } from "../../../../data/customerDetailData";
import { PRODUCT_SHELL_ROUTES } from "../../../../data/productShellNav";
import CustomerBalanceSummary from "./CustomerBalanceSummary";
import CustomerDetailsRail from "./CustomerDetailsRail";
import CustomerHeaderActions from "./CustomerHeaderActions";
import CustomerActivityPanel from "./CustomerActivityPanel";
import CustomerRecentActivity from "./CustomerRecentActivity";
import "./customer-detail.css";

/**
 * Customer record — answers "what do they owe me, and what do I do next?"
 * Layout: identity + actions → balance and ageing → recent transactions and
 * activity timeline, with contact, terms, and payment behaviour in the rail.
 */
export default function CustomerDetailPage() {
  const { customerId = "" } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const customer = getCustomerRecord(customerId);
  // PROTOTYPE: archive state and toasts live in page state — nothing persists.
  const [archived, setArchived] = useState(customer?.archived ?? false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!customer) {
    return (
      <div className="product-shell-page--full-width customer-detail" aria-label="Customer not found">
        <div className="customer-detail__not-found">
          <Typography variant="h2" as="h1" mb={1}>
            Customer not found
          </Typography>
          <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
            This customer may have been deleted, or the link is out of date.
          </Typography>
        </div>
      </div>
    );
  }

  const meta = [
    customer.reference,
    `Customer since ${formatMonthYearDaysAgo(customer.customerSinceDaysAgo)}`,
    archived ? "Archived" : "Active",
  ];

  return (
    <div className="product-shell-page--full-width customer-detail" aria-label={customer.name}>
      <header className="customer-detail__header">
        <div className="customer-detail__identity">
          <h1 className="customer-detail__title">{customer.name}</h1>
          <p className="customer-detail__meta">
            {meta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        </div>
        <CustomerHeaderActions
          customer={customer}
          archived={archived}
          onNewInvoice={() => navigate(PRODUCT_SHELL_ROUTES.invoicesNew)}
          onStatementSent={() => setToastMessage(`Statement sent to ${customer.email}`)}
          onArchiveToggle={() => {
            setArchived((current) => !current);
            setToastMessage(archived ? `${customer.name} restored` : `${customer.name} archived`);
          }}
        />
      </header>

      <div className="customer-detail__layout">
        <div className="customer-detail__main">
          <CustomerBalanceSummary customer={customer} />
          <CustomerRecentActivity
            customer={customer}
            onCreateInvoice={() => navigate(PRODUCT_SHELL_ROUTES.invoicesNew)}
          />
          <section className="customer-detail__timeline" aria-label="Customer activity timeline">
            <CustomerActivityPanel customer={customer} />
          </section>
        </div>
        <CustomerDetailsRail customer={customer} />
      </div>

      <Toast
        open={toastMessage !== null}
        variant="success"
        onDismiss={() => setToastMessage(null)}
        timeout={5000}
      >
        {toastMessage}
      </Toast>
    </div>
  );
}
