import { useMemo, useRef, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pager from "carbon-react/lib/components/pager";
import Typography from "carbon-react/lib/components/typography";
import ListPageColumnSettings from "../../../../components/list-page/ListPageColumnSettings";
import ListPageToolbar from "../../../../components/list-page/ListPageToolbar";
import { filterCustomerInvoices, type CustomerRecord } from "../../../../data/customerDetailData";
import { ENTITY_LIST_PAGE_SIZE_OPTIONS } from "../../../../data/entityListPagesData";
import usePagerTablerIcons from "../../../../hooks/usePagerTablerIcons";
import {
  CUSTOMER_ACTIVITY_COLUMNS,
  CUSTOMER_ACTIVITY_LOCKED_COLUMN_IDS,
  type CustomerActivityColumnId,
} from "./customerActivityColumns";
import CustomerInvoicesTable from "./CustomerInvoicesTable";
import "../../../../components/list-page/list-page.css";

const PAGE_SIZE = 10;

const TOGGLEABLE_ACTIVITY_COLUMNS = CUSTOMER_ACTIVITY_COLUMNS.filter(
  (column) =>
    !CUSTOMER_ACTIVITY_LOCKED_COLUMN_IDS.includes(column.id as CustomerActivityColumnId),
);

type CustomerInvoicesLedgerProps = {
  customer: CustomerRecord;
  onOpenInvoice: (path: string) => void;
  onCreateInvoice: () => void;
  /** When false, the page supplies the Activity heading (full activity route). */
  showHeading?: boolean;
};

export default function CustomerInvoicesLedger({
  customer,
  onOpenInvoice,
  onCreateInvoice,
  showHeading = true,
}: CustomerInvoicesLedgerProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState("");
  const [hiddenColumnIds, setHiddenColumnIds] = useState<ReadonlySet<string>>(() => new Set());
  const pagerRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const allInvoices = filterCustomerInvoices(customer.invoices, "all");
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allInvoices;
    return allInvoices.filter((invoice) => invoice.number.toLowerCase().includes(query));
  }, [customer.invoices, searchQuery]);

  const lastPage = Math.max(1, Math.ceil(rows.length / pageSize));
  const visiblePage = Math.min(page, lastPage);
  const visibleRows = rows.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);
  const hasSearch = searchQuery.trim().length > 0;
  usePagerTablerIcons(pagerRef, visiblePage, lastPage);

  if (customer.invoices.length === 0) {
    return (
      <section
        className="customer-ledger customer-ledger--empty"
        aria-labelledby={showHeading ? "customer-ledger-heading" : undefined}
      >
        {showHeading ? (
          <h2 id="customer-ledger-heading" className="customer-ledger__heading">
            Activity
          </h2>
        ) : null}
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
    <section
      className="customer-ledger"
      aria-labelledby={showHeading ? "customer-ledger-heading" : undefined}
    >
      {showHeading ? (
        <h2 id="customer-ledger-heading" className="customer-ledger__heading">
          Activity
        </h2>
      ) : null}

      <div className="customer-ledger__controls">
        <ListPageToolbar
          searchQuery={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            setPage(1);
          }}
          searchAriaLabel="Search transactions"
          filterAriaLabel="Filter transactions"
          settingsAriaLabel="Transactions table settings"
          settings={
            <ListPageColumnSettings
              columns={TOGGLEABLE_ACTIVITY_COLUMNS}
              hiddenColumnIds={hiddenColumnIds}
              onHiddenColumnIdsChange={setHiddenColumnIds}
              settingsAriaLabel="Transactions table settings"
              lockedColumnLabels={["Invoice"]}
            />
          }
        />
      </div>

      <div>
        {rows.length === 0 ? (
          <div className="customer-ledger__empty customer-ledger__empty--tab">
            <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
              {hasSearch ? "No matching invoices. Try a different search term." : null}
            </Typography>
          </div>
        ) : (
          <CustomerInvoicesTable
            caption={`Activity for ${customer.name}`}
            invoices={visibleRows}
            hiddenColumnIds={hiddenColumnIds}
            onOpenInvoice={onOpenInvoice}
          />
        )}

        {rows.length > pageSize ? (
          <div ref={pagerRef} className="list-page__pager">
            <Pager
              currentPage={visiblePage}
              totalRecords={rows.length}
              pageSize={pageSize}
              pageSizeSelectionOptions={ENTITY_LIST_PAGE_SIZE_OPTIONS}
              onPagination={(nextPage, nextPageSize) => {
                setPage(nextPage);
                setPageSize(nextPageSize);
              }}
              showPageSizeSelection
              showTotalRecords
              size="small"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
