import { useEffect, useMemo, useRef, useState } from "react";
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
import Typography from "carbon-react/lib/components/typography";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import ListPageToolbar from "../../components/list-page/ListPageToolbar";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import {
  formatInvoiceGbp,
  getInvoiceTabCounts,
  getInvoicesForTab,
  INVOICE_PAGE_SIZE_OPTIONS,
  INVOICE_TABS,
  INVOICES_PAGE,
  type InvoiceListItem,
  type InvoiceTabId,
} from "../../data/invoicesPageData";
import "../../components/list-page/list-page.css";
import "./invoices.css";

function isInvoiceTabId(value: string | null): value is InvoiceTabId {
  return INVOICE_TABS.some((tab) => tab.id === value);
}

function invoiceMatchesSearch(invoice: InvoiceListItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  return [
    invoice.number,
    invoice.customer,
    invoice.invoiceDate,
    invoice.dueDate,
    invoice.paidDate ?? "",
    formatInvoiceGbp(invoice.totalGbp),
    formatInvoiceGbp(invoice.outstandingGbp),
  ].some((value) => value.toLowerCase().includes(normalized));
}

/**
 * Sales → Invoices list.
 * Status switcher filters the same table by status (Drafts / Outstanding / Overdue / Paid).
 * Rows with a detailPath (currently SI-2851) open the full invoice view.
 */
export default function InvoicesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const initialTab = isInvoiceTabId(tabFromUrl) ? tabFromUrl : "outstanding";

  const [activeTab, setActiveTab] = useState<InvoiceTabId>(initialTab);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(INVOICES_PAGE.pageSize);
  const [searchQuery, setSearchQuery] = useState("");
  const counts = useMemo(() => getInvoiceTabCounts(), []);

  const statusOptions = useMemo(
    () =>
      INVOICE_TABS.map((tab) => ({
        ...tab,
        label: `${tab.label} (${counts[tab.id]})`,
      })),
    [counts],
  );

  useEffect(() => {
    if (isInvoiceTabId(tabFromUrl) && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
      setPage(1);
    }
  }, [tabFromUrl, activeTab]);

  const handleTabChange = (tabId: InvoiceTabId) => {
    setActiveTab(tabId);
    setPage(1);
    setSearchQuery("");
    navigate(`/invoices?tab=${tabId}`, { replace: true });
  };

  const activePanelId =
    INVOICE_TABS.find((tab) => tab.id === activeTab)?.panelId ?? "invoices-panel-outstanding";

  return (
    <div className="product-shell-page--full-width invoices-page" aria-label="Invoices">
      <header className="invoices-page__header">
        <div className="invoices-page__heading">
          <p className="product-shell-page__eyebrow">{INVOICES_PAGE.sectionLabel}</p>
          <h1 className="invoices-page__title">{INVOICES_PAGE.title}</h1>
        </div>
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

      <div className="invoices-page__controls">
        <div className="list-page__tabs-bar">
          <ListPageStatusControl
            activeId={activeTab}
            ariaLabel="Invoice status"
            onChange={handleTabChange}
            options={statusOptions}
          />

          <ListPageToolbar
            searchQuery={searchQuery}
            onSearchChange={(value) => {
              setSearchQuery(value);
              setPage(1);
            }}
            searchAriaLabel="Search invoices"
            filterAriaLabel="Filter invoices"
            settingsAriaLabel="Invoice table settings"
          />
        </div>

        <div id={activePanelId} role="tabpanel">
          <InvoiceStatusPanel
            tabId={activeTab}
            page={page}
            pageSize={pageSize}
            searchQuery={searchQuery}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onOpenInvoice={(path) => navigate(path)}
          />
        </div>
      </div>
    </div>
  );
}

type InvoiceStatusPanelProps = {
  tabId: InvoiceTabId;
  page: number;
  pageSize: number;
  searchQuery: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onOpenInvoice: (path: string) => void;
};

function InvoiceStatusPanel({
  tabId,
  page,
  pageSize,
  searchQuery,
  onPageChange,
  onPageSizeChange,
  onOpenInvoice,
}: InvoiceStatusPanelProps) {
  const invoices = useMemo(() => {
    const tabInvoices = getInvoicesForTab(tabId);
    return tabInvoices.filter((invoice) => invoiceMatchesSearch(invoice, searchQuery));
  }, [tabId, searchQuery]);

  const pageStart = (page - 1) * pageSize;
  const rows = invoices.slice(pageStart, pageStart + pageSize);
  const lastPage = Math.max(1, Math.ceil(invoices.length / pageSize));
  const pagerRef = useRef<HTMLDivElement>(null);
  usePagerTablerIcons(pagerRef, page, lastPage);
  const empty = INVOICES_PAGE.empty[tabId];
  const tabLabel = INVOICE_TABS.find((tab) => tab.id === tabId)?.label ?? "Invoices";
  const hasSearch = searchQuery.trim().length > 0;

  if (invoices.length === 0) {
    return (
      <div className="list-page__empty">
        <Typography variant="h3" as="h2" mb={1}>
          {hasSearch ? "No matching invoices" : empty.title}
        </Typography>
        <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
          {hasSearch ? "Try a different search term." : empty.body}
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

      {invoices.length > INVOICES_PAGE.pageSize ? (
        <div ref={pagerRef} className="list-page__pager">
          <Pager
            currentPage={page}
            totalRecords={invoices.length}
            pageSize={pageSize}
            pageSizeSelectionOptions={INVOICE_PAGE_SIZE_OPTIONS}
            onPagination={(nextPage, nextPageSize) => {
              onPageChange(nextPage);
              onPageSizeChange(nextPageSize);
            }}
            showPageSizeSelection
            size="small"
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
    <div className="list-page-table">
      <FlatTable caption={caption} colorTheme="transparent-base" size="medium">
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
                data-element={isClickable ? "list-page-row-clickable" : "list-page-row"}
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
                  <FlatTableCell align="right">
                    <span className="list-page-table__amount">{invoice.daysOverdue}</span>
                  </FlatTableCell>
                ) : null}
                <FlatTableCell align="right">
                  <span className="list-page-table__amount">
                    {formatInvoiceGbp(invoice.totalGbp)}
                  </span>
                </FlatTableCell>
                {tabId === "outstanding" || tabId === "overdue" ? (
                  <FlatTableCell align="right">
                    <span className="list-page-table__amount">
                      {formatInvoiceGbp(invoice.outstandingGbp)}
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
