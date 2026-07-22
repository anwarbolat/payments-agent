import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import Pager from "carbon-react/lib/components/pager";
import {
  Tabs,
  Tab,
  TabList,
  TabPanel,
} from "carbon-react/lib/components/tabs/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  formatInvoiceGbp,
  getInvoiceTabCounts,
  getInvoicesForTab,
  INVOICE_TABS,
  INVOICES_PAGE,
  type InvoiceListItem,
  type InvoiceTabId,
} from "../../data/invoicesPageData";
import "./invoices.css";

function isInvoiceTabId(value: string | null): value is InvoiceTabId {
  return INVOICE_TABS.some((tab) => tab.id === value);
}

/**
 * Sales → Invoices list.
 * Tabs filter the same table by status (Drafts / Outstanding / Overdue / Paid).
 * Rows with a detailPath (currently SI-2851) open the full invoice view.
 */
export default function InvoicesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const initialTab = isInvoiceTabId(tabFromUrl) ? tabFromUrl : "outstanding";

  const [activeTab, setActiveTab] = useState<InvoiceTabId>(initialTab);
  const [page, setPage] = useState(1);
  const counts = useMemo(() => getInvoiceTabCounts(), []);

  useEffect(() => {
    if (isInvoiceTabId(tabFromUrl) && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
      setPage(1);
    }
  }, [tabFromUrl, activeTab]);

  const handleTabChange = (tabId: string) => {
    if (!isInvoiceTabId(tabId)) return;
    setActiveTab(tabId);
    setPage(1);
    navigate(`/spend/invoices?tab=${tabId}`, { replace: true });
  };

  return (
    <div className="invoices-page" aria-label="Invoices">
      <header className="invoices-page__header">
        <h1 className="invoices-page__title">{INVOICES_PAGE.title}</h1>
        <div className="invoices-page__actions">
          {/* PROTOTYPE: popover items are layout-only — wire to real flows later */}
          <span className="invoices-page__menu-host">
            <ActionPopover aria-label="More invoice actions">
              <ActionPopoverItem onClick={() => undefined}>
                Create credit note
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                Import invoices
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                Export invoices
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                Invoice settings
              </ActionPopoverItem>
            </ActionPopover>
          </span>

          {/* PROTOTYPE: recurring list not wired — button is for layout fidelity */}
          <ButtonNext variantType="secondary" size="medium">
            {INVOICES_PAGE.recurringLabel}
          </ButtonNext>

          {/* PROTOTYPE: create flow not wired — button is for layout fidelity */}
          <ButtonNext variantType="primary" size="medium">
            {INVOICES_PAGE.createLabel}
          </ButtonNext>
        </div>
      </header>

      <div className="invoices-page__tabs">
        <Tabs selectedTabId={activeTab} size="medium">
          <TabList ariaLabel="Invoice status" onTabChange={handleTabChange}>
            {INVOICE_TABS.map((tab) => (
              <Tab
                key={tab.id}
                id={tab.id}
                controls={tab.panelId}
                label={`${tab.label} (${counts[tab.id]})`}
              />
            ))}
          </TabList>

          {INVOICE_TABS.map((tab) => (
            <TabPanel key={tab.id} id={tab.panelId} tabId={tab.id}>
              <InvoiceTabPanel
                tabId={tab.id}
                page={activeTab === tab.id ? page : 1}
                onPageChange={setPage}
                onOpenInvoice={(path) => navigate(path)}
              />
            </TabPanel>
          ))}
        </Tabs>
      </div>
    </div>
  );
}

type InvoiceTabPanelProps = {
  tabId: InvoiceTabId;
  page: number;
  onPageChange: (page: number) => void;
  onOpenInvoice: (path: string) => void;
};

function InvoiceTabPanel({
  tabId,
  page,
  onPageChange,
  onOpenInvoice,
}: InvoiceTabPanelProps) {
  const invoices = useMemo(() => getInvoicesForTab(tabId), [tabId]);
  const pageSize = INVOICES_PAGE.pageSize;
  const pageStart = (page - 1) * pageSize;
  const rows = invoices.slice(pageStart, pageStart + pageSize);
  const empty = INVOICES_PAGE.empty[tabId];
  const tabLabel = INVOICE_TABS.find((tab) => tab.id === tabId)?.label ?? "Invoices";

  if (invoices.length === 0) {
    return (
      <div className="invoices-page__empty">
        <Typography variant="h3" as="h2" mb={1}>
          {empty.title}
        </Typography>
        <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
          {empty.body}
        </Typography>
      </div>
    );
  }

  return (
    <div className="invoices-page__table-block">
      <InvoiceTable
        tabId={tabId}
        rows={rows}
        caption={`${tabLabel} list`}
        onOpenInvoice={onOpenInvoice}
      />

      {invoices.length > pageSize ? (
        <div className="invoices-page__pager">
          <Pager
            currentPage={page}
            totalRecords={invoices.length}
            pageSize={pageSize}
            onPagination={(nextPage) => onPageChange(nextPage)}
            showPageSizeSelection={false}
            showPageSizeLabelBefore={false}
            showPageSizeLabelAfter={false}
          />
        </div>
      ) : null}
    </div>
  );
}

type InvoiceTableProps = {
  tabId: InvoiceTabId;
  rows: InvoiceListItem[];
  caption: string;
  onOpenInvoice: (path: string) => void;
};

function InvoiceTable({ tabId, rows, caption, onOpenInvoice }: InvoiceTableProps) {
  return (
    <FlatTable caption={caption} colorTheme="dark" size="medium">
      <FlatTableHead>
        <FlatTableRow>
          <FlatTableHeader>Invoice</FlatTableHeader>
          <FlatTableHeader>Customer</FlatTableHeader>
          <FlatTableHeader>Invoice date</FlatTableHeader>
          {tabId === "paid" ? (
            <FlatTableHeader>Paid date</FlatTableHeader>
          ) : (
            <FlatTableHeader>Due date</FlatTableHeader>
          )}
          {tabId === "overdue" ? (
            <FlatTableHeader align="right">Days overdue</FlatTableHeader>
          ) : null}
          <FlatTableHeader align="right">Total</FlatTableHeader>
          {tabId === "outstanding" || tabId === "overdue" ? (
            <FlatTableHeader align="right">Outstanding</FlatTableHeader>
          ) : null}
        </FlatTableRow>
      </FlatTableHead>
      <FlatTableBody>
        {rows.map((invoice) => {
          const isClickable = Boolean(invoice.detailPath);
          return (
            <FlatTableRow
              key={invoice.id}
              data-element={isClickable ? "invoice-row-clickable" : "invoice-row"}
              onClick={
                invoice.detailPath
                  ? () => onOpenInvoice(invoice.detailPath!)
                  : undefined
              }
            >
              <FlatTableCell>{invoice.number}</FlatTableCell>
              <FlatTableCell>{invoice.customer}</FlatTableCell>
              <FlatTableCell>{invoice.invoiceDate}</FlatTableCell>
              <FlatTableCell>
                {tabId === "paid" ? invoice.paidDate : invoice.dueDate}
              </FlatTableCell>
              {tabId === "overdue" ? (
                <FlatTableCell align="right">{invoice.daysOverdue}</FlatTableCell>
              ) : null}
              <FlatTableCell align="right">{formatInvoiceGbp(invoice.totalGbp)}</FlatTableCell>
              {tabId === "outstanding" || tabId === "overdue" ? (
                <FlatTableCell align="right">
                  {formatInvoiceGbp(invoice.outstandingGbp)}
                </FlatTableCell>
              ) : null}
            </FlatTableRow>
          );
        })}
      </FlatTableBody>
    </FlatTable>
  );
}
