import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import {
  getCustomerActivityPath,
  getRecentCustomerInvoices,
  type CustomerRecord,
} from "../../../../data/customerDetailData";
import CustomerInvoicesTable from "./CustomerInvoicesTable";
import "../../../../components/list-page/list-page.css";

const RECENT_LIMIT = 5;

type CustomerRecentActivityProps = {
  customer: CustomerRecord;
  onCreateInvoice: () => void;
};

export default function CustomerRecentActivity({
  customer,
  onCreateInvoice,
}: CustomerRecentActivityProps) {
  const navigate = useNavigate();
  const recentInvoices = getRecentCustomerInvoices(customer.invoices, RECENT_LIMIT);
  const activityPath = getCustomerActivityPath(customer.id);
  const showViewAll = customer.invoices.length > 0;

  if (customer.invoices.length === 0) {
    return (
      <section
        className="customer-recent-activity customer-recent-activity--empty"
        aria-labelledby="customer-recent-activity-heading"
      >
        <h2 id="customer-recent-activity-heading" className="customer-recent-activity__heading">
          Transactions
        </h2>
        <div className="customer-ledger__empty">
          <Typography variant="h3" as="p" mb={1}>
            No invoices yet
          </Typography>
          <Typography variant="p" as="p" mb={3} color="var(--colorsUtilityYin065)">
            Invoices you raise for {customer.name} will appear here.
          </Typography>
          <ButtonNext variantType="secondary" size="medium" onClick={onCreateInvoice}>
            Create invoice
          </ButtonNext>
        </div>
      </section>
    );
  }

  return (
    <section className="customer-recent-activity" aria-labelledby="customer-recent-activity-heading">
      <h2 id="customer-recent-activity-heading" className="customer-recent-activity__heading">
        Transactions
      </h2>

      <CustomerInvoicesTable
        caption={`Five most recent transactions for ${customer.name}`}
        invoices={recentInvoices}
        onOpenInvoice={(path) => navigate(path)}
      />

      {showViewAll ? (
        <div className="customer-recent-activity__footer">
          <Link
            href={activityPath}
            onClick={(event) => {
              event.preventDefault();
              navigate(activityPath);
            }}
          >
            View all transactions
          </Link>
        </div>
      ) : null}
    </section>
  );
}
