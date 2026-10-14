import { useNavigate, useParams } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { getCustomerRecord } from "../../../../data/customerDetailData";
import { PRODUCT_SHELL_ROUTES } from "../../../../data/productShellNav";
import CustomerInvoicesLedger from "./CustomerInvoicesLedger";
import "./customer-detail.css";

/** Full transaction list for one customer — tabs, search, filters, and pagination. */
export default function CustomerActivityPage() {
  const { customerId = "" } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const customer = getCustomerRecord(customerId);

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

  return (
    <div className="product-shell-page--full-width customer-detail customer-activity-page" aria-label={`${customer.name} transactions`}>
      <header className="customer-detail__header customer-activity-page__header">
        <div className="customer-detail__identity">
          <h1 className="customer-detail__title">Transactions</h1>
          <p className="customer-detail__meta">
            <span>{customer.name}</span>
            <span>{customer.reference}</span>
          </p>
        </div>
      </header>

      <CustomerInvoicesLedger
        customer={customer}
        showHeading={false}
        onOpenInvoice={(path) => navigate(path)}
        onCreateInvoice={() => navigate(PRODUCT_SHELL_ROUTES.invoicesNew)}
      />
    </div>
  );
}
