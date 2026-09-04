import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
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
import ExpandableToolbarSearch from "../../components/toolbar/ExpandableToolbarSearch";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import InvoiceFilterPanel from "../../components/invoices/InvoiceFilterPanel";
import InvoiceColumnSettings from "../../components/invoices/InvoiceColumnSettings";
import InvoiceSortableHeader from "../../components/invoices/InvoiceSortableHeader";
import InvoiceRowActions from "../../components/invoices/InvoiceRowActions";
import InvoiceSplitPreview from "../../components/invoices/InvoiceSplitPreview";
import InvoiceActionDialogs from "../../components/invoices/InvoiceActionDialogs";
import { useInvoiceWorkspace } from "../../components/invoices/InvoiceWorkspaceContext";
import { useInvoiceActionHandler } from "../../components/invoices/useInvoiceActionHandler";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  formatInvoiceGbp,
  getInvoiceTabCounts,
  getInvoicesForTab,
  INVOICE_LIFECYCLE_LABELS,
  INVOICE_PAGE_SIZE_OPTIONS,
  INVOICE_TABS,
  INVOICES_PAGE,
  type InvoiceListItem,
  type InvoiceTabId,
} from "../../data/invoicesPageData";
import {
  compareInvoices,
  createEmptyInvoiceListFilters,
  invoiceMatchesFilters,
  invoiceMatchesSearch,
  type InvoiceColumnId,
  type InvoiceListFilters,
  type InvoiceSortColumn,
  type InvoiceSortDirection,
} from "../../utils/invoiceListFilters";
import "../../components/list-page/list-page.css";
import "./invoices.css";

const SPLIT_MIN_WIDTH = 1025;

function isInvoiceTabId(value: string | null): value is InvoiceTabId {
  return INVOICE_TABS.some((tab) => tab.id === value);
}

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { invoices, statusMessage, openDialog } = useInvoiceWorkspace();
  const { runCopilotAction } = useAskSageCopilot();
  const previewHeadingRef = useRef<HTMLHeadingElement>(null);

  const tabFromUrl = searchParams.get("tab");
  const invoiceFromUrl = searchParams.get("invoice");
  const searchFromUrl = searchParams.get("q") ?? "";
  const activeTab: InvoiceTabId = isInvoiceTabId(tabFromUrl) ? tabFromUrl : "outstanding";
  const [page, setPage] = useState(1);
  const [pageTab, setPageTab] = useState(activeTab);
  if (pageTab !== activeTab) {
    setPageTab(activeTab);
    setPage(1);
  }
  const [pageSize, setPageSize] = useState<number>(INVOICES_PAGE.pageSize);
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [filters, setFilters] = useState<InvoiceListFilters>(createEmptyInvoiceListFilters);
  const [hiddenColumns, setHiddenColumns] = useState<Set<InvoiceColumnId>>(new Set());
  const [sortColumn, setSortColumn] = useState<InvoiceSortColumn>("invoiceDate");
  const [sortDirection, setSortDirection] = useState<InvoiceSortDirection>("desc");
  const [listPercent, setListPercent] = useState(50);
  const [isDesktopSplit, setIsDesktopSplit] = useState(
    () => window.matchMedia(`(min-width: ${SPLIT_MIN_WIDTH}px)`).matches,
  );

  const counts = useMemo(() => getInvoiceTabCounts(invoices), [invoices]);
  const selectedInvoice = invoiceFromUrl
    ? invoices.find((invoice) => invoice.id === invoiceFromUrl || invoice.number === invoiceFromUrl)
    : undefined;
  const previewOpen = Boolean(selectedInvoice) && isDesktopSplit;

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${SPLIT_MIN_WIDTH}px)`);
    const sync = () => setIsDesktopSplit(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value == null || value === "") next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  const closePreview = () => {
    const closedId = selectedInvoice?.id;
    updateParams({ invoice: null });
    if (closedId) {
      window.requestAnimationFrame(() => {
        const row = document.querySelector<HTMLElement>(`[data-invoice-id="${closedId}"]`);
        row?.focus();
      });
    }
  };

  useEffect(() => {
    if (!selectedInvoice || isDesktopSplit) return;
    navigate(`/invoices/${selectedInvoice.id}?tab=${activeTab}`, { replace: true });
  }, [selectedInvoice, isDesktopSplit, activeTab, navigate]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !previewOpen) return;
      event.preventDefault();
      closePreview();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const openInvoice = (invoice: InvoiceListItem) => {
    if (isDesktopSplit) {
      updateParams({ tab: activeTab, invoice: invoice.id });
      return;
    }
    navigate(`/invoices/${invoice.id}?tab=${activeTab}`);
  };

  const handleAction = useInvoiceActionHandler(
    openInvoice,
    (invoice) => navigate(`/invoices/${invoice.id}?tab=${activeTab}`),
  );

  const handleTabChange = (tabId: InvoiceTabId) => {
    setPage(1);
    setFilters(createEmptyInvoiceListFilters());
    updateParams({ tab: tabId, invoice: previewOpen ? invoiceFromUrl : null });
  };

  const handleSort = (column: InvoiceSortColumn) => {
    if (sortColumn === column) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortColumn(column);
    setSortDirection(column === "total" || column === "outstanding" ? "desc" : "asc");
  };

  const statusOptions = useMemo(
    () =>
      INVOICE_TABS.map((tab) => ({
        ...tab,
        label: `${tab.label} (${counts[tab.id]})`,
      })),
    [counts],
  );

  const filteredInvoices = useMemo(() => {
    return getInvoicesForTab(activeTab, invoices)
      .filter((invoice) => invoiceMatchesSearch(invoice, searchQuery))
      .filter((invoice) => invoiceMatchesFilters(invoice, filters))
      .sort((left, right) => compareInvoices(left, right, sortColumn, sortDirection));
  }, [activeTab, invoices, searchQuery, filters, sortColumn, sortDirection]);

  const pageStart = (page - 1) * pageSize;
  const rows = filteredInvoices.slice(pageStart, pageStart + pageSize);
  const lastPage = Math.max(1, Math.ceil(filteredInvoices.length / pageSize));
  const pagerRef = useRef<HTMLDivElement>(null);
  usePagerTablerIcons(pagerRef, page, lastPage);
  const empty = INVOICES_PAGE.empty[activeTab];
  const tabLabel = INVOICE_TABS.find((tab) => tab.id === activeTab)?.label ?? "Invoices";
  const hasSearch = searchQuery.trim().length > 0;
  const showColumn = (id: InvoiceColumnId) => !hiddenColumns.has(id);

  return (
    <div
      className={[
        "product-shell-page--full-width invoices-page",
        previewOpen ? "invoices-page--preview-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Invoices"
    >
      <div className="invoices-page__live" aria-live="polite">{statusMessage}</div>

      <header className="invoices-page__header">
        <div className="invoices-page__heading">
          <p className="product-shell-page__eyebrow">{INVOICES_PAGE.sectionLabel}</p>
          <h1 className="invoices-page__title">{INVOICES_PAGE.title}</h1>
        </div>
        <div className="invoices-page__actions">
          <span className="invoices-page__menu-host">
            <ActionPopover aria-label="More invoice actions">
              <ActionPopoverItem onClick={() => openDialog({ type: "credit-note" })}>
                Create credit note
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => openDialog({ type: "import" })}>
                Import invoices
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => openDialog({ type: "export" })}>
                Export invoices
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => navigate("/settings/invoicing")}>
                Invoice settings
              </ActionPopoverItem>
            </ActionPopover>
          </span>
          <ButtonNext
            variantType="secondary"
            size="medium"
            onClick={() => navigate("/invoices/recurring")}
          >
            {INVOICES_PAGE.recurringLabel}
          </ButtonNext>
          <ButtonNext
            variantType="primary"
            size="medium"
            onClick={() => {
              runCopilotAction(
                "create-invoice",
                "Create a sales invoice for a customer.",
              );
              navigate(PRODUCT_SHELL_ROUTES.businessFeed);
            }}
          >
            {INVOICES_PAGE.createLabel}
          </ButtonNext>
        </div>
      </header>

      <div className="invoices-page__sticky-controls">
        <div className="list-page__tabs-bar">
          <ListPageStatusControl
            activeId={activeTab}
            ariaLabel="Invoice status"
            onChange={handleTabChange}
            options={statusOptions}
          />
          <div className="list-page-toolbar" role="toolbar" aria-label="Invoice list controls">
            <ExpandableToolbarSearch
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                setPage(1);
                updateParams({ q: value });
              }}
              ariaLabel="Search invoices"
            />
            <InvoiceFilterPanel
              tabId={activeTab}
              invoices={getInvoicesForTab(activeTab, invoices)}
              filters={filters}
              onFiltersChange={(next) => {
                setFilters(next);
                setPage(1);
              }}
            />
            <InvoiceColumnSettings
              tabId={activeTab}
              hiddenColumns={hiddenColumns}
              onHiddenColumnsChange={(next) => setHiddenColumns(new Set(next))}
            />
          </div>
        </div>
      </div>

      <div
        className={previewOpen ? "invoice-split" : undefined}
        data-copilot-chat-row={previewOpen ? "true" : undefined}
        style={
          previewOpen
            ? ({
                "--invoice-list-size": `${listPercent}fr`,
                "--invoice-preview-size": `${100 - listPercent}fr`,
              } as CSSProperties)
            : undefined
        }
      >
        <div className={previewOpen ? "invoice-split__list" : undefined}>
          <div id={INVOICE_TABS.find((tab) => tab.id === activeTab)?.panelId} role="tabpanel">
            {filteredInvoices.length === 0 ? (
              <div className="list-page__empty">
                <Typography variant="h3" as="h2" mb={1}>
                  {hasSearch ? "No matching invoices" : empty.title}
                </Typography>
                <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
                  {hasSearch ? "Try a different search term." : empty.body}
                </Typography>
              </div>
            ) : (
              <div className="invoices-page__table-block">
                <div className="list-page-table list-page-table--invoices">
                  <FlatTable caption={`${tabLabel} list`} colorTheme="transparent-base" size="medium">
                    <FlatTableHead>
                      <FlatTableRow>
                        <InvoiceSortableHeader
                          label="Invoice"
                          column="number"
                          activeColumn={sortColumn}
                          direction={sortDirection}
                          dataRole="invoice-column-number"
                          onSort={handleSort}
                        />
                        <InvoiceSortableHeader
                          label="Customer"
                          column="customer"
                          activeColumn={sortColumn}
                          direction={sortDirection}
                          dataRole="invoice-column-customer"
                          onSort={handleSort}
                        />
                        {showColumn("reference") ? (
                          <InvoiceSortableHeader
                            label="Reference"
                            column="reference"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            dataRole="invoice-column-reference"
                            onSort={handleSort}
                          />
                        ) : null}
                        {showColumn("status") ? (
                          <InvoiceSortableHeader
                            label="Status"
                            column="status"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            dataRole="invoice-column-status"
                            onSort={handleSort}
                          />
                        ) : null}
                        {showColumn("invoiceDate") ? (
                          <InvoiceSortableHeader
                            label="Invoice date"
                            column="invoiceDate"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            dataRole="invoice-column-invoice-date"
                            onSort={handleSort}
                          />
                        ) : null}
                        {showColumn("dueDate") ? (
                          <InvoiceSortableHeader
                            label={activeTab === "paid" ? "Paid date" : "Due date"}
                            column="dueDate"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            dataRole="invoice-column-due-date"
                            onSort={handleSort}
                          />
                        ) : null}
                        {activeTab === "overdue" && showColumn("daysOverdue") ? (
                          <FlatTableHeader align="right" data-role="invoice-column-days-overdue">
                            Days overdue
                          </FlatTableHeader>
                        ) : null}
                        {showColumn("total") ? (
                          <InvoiceSortableHeader
                            label="Total"
                            column="total"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            align="right"
                            dataRole="invoice-column-total"
                            onSort={handleSort}
                          />
                        ) : null}
                        {showColumn("outstanding") ? (
                          <InvoiceSortableHeader
                            label="Outstanding"
                            column="outstanding"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            align="right"
                            dataRole="invoice-column-outstanding"
                            onSort={handleSort}
                          />
                        ) : null}
                        <FlatTableHeader align="right" data-role="invoice-action-column-header">
                          Action
                        </FlatTableHeader>
                      </FlatTableRow>
                    </FlatTableHead>
                    <FlatTableBody>
                      {rows.map((invoice) => {
                        const isSelected = selectedInvoice?.id === invoice.id;
                        return (
                          <FlatTableRow
                            key={invoice.id}
                            data-element="list-page-row-clickable"
                            data-invoice-id={invoice.id}
                            data-selected={isSelected ? "true" : undefined}
                            onClick={() => openInvoice(invoice)}
                          >
                            <FlatTableCell data-role="invoice-column-number">
                              {invoice.number}
                            </FlatTableCell>
                            <FlatTableCell data-role="invoice-column-customer">
                              {invoice.customer}
                            </FlatTableCell>
                            {showColumn("reference") ? (
                              <FlatTableCell data-role="invoice-column-reference">
                                {invoice.reference}
                              </FlatTableCell>
                            ) : null}
                            {showColumn("status") ? (
                              <FlatTableCell data-role="invoice-column-status">
                                {INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus]}
                              </FlatTableCell>
                            ) : null}
                            {showColumn("invoiceDate") ? (
                              <FlatTableCell data-role="invoice-column-invoice-date">
                                {invoice.invoiceDate}
                              </FlatTableCell>
                            ) : null}
                            {showColumn("dueDate") ? (
                              <FlatTableCell data-role="invoice-column-due-date">
                                {activeTab === "paid" ? invoice.paidDate : invoice.dueDate}
                              </FlatTableCell>
                            ) : null}
                            {activeTab === "overdue" && showColumn("daysOverdue") ? (
                              <FlatTableCell align="right" data-role="invoice-column-days-overdue">
                                <span className="list-page-table__amount">{invoice.daysOverdue}</span>
                              </FlatTableCell>
                            ) : null}
                            {showColumn("total") ? (
                              <FlatTableCell align="right" data-role="invoice-column-total">
                                <span className="list-page-table__amount">
                                  {formatInvoiceGbp(invoice.totalGbp)}
                                </span>
                              </FlatTableCell>
                            ) : null}
                            {showColumn("outstanding") ? (
                              <FlatTableCell align="right" data-role="invoice-column-outstanding">
                                <span className="list-page-table__amount">
                                  {formatInvoiceGbp(invoice.outstandingGbp)}
                                </span>
                              </FlatTableCell>
                            ) : null}
                            <FlatTableCell align="right" data-role="invoice-action-column">
                              <InvoiceRowActions invoice={invoice} onAction={handleAction} />
                            </FlatTableCell>
                          </FlatTableRow>
                        );
                      })}
                    </FlatTableBody>
                  </FlatTable>
                </div>
                {filteredInvoices.length > INVOICES_PAGE.pageSize ? (
                  <div ref={pagerRef} className="list-page__pager">
                    <Pager
                      currentPage={page}
                      totalRecords={filteredInvoices.length}
                      pageSize={pageSize}
                      pageSizeSelectionOptions={INVOICE_PAGE_SIZE_OPTIONS}
                      onPagination={(nextPage, nextPageSize) => {
                        setPage(nextPage);
                        setPageSize(nextPageSize);
                      }}
                      showPageSizeSelection
                      size="small"
                    />
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {previewOpen && selectedInvoice ? (
          <InvoiceSplitPreview
            invoice={selectedInvoice}
            listPercent={listPercent}
            onListPercentChange={setListPercent}
            onClose={closePreview}
            onExpand={() => navigate(`/invoices/${selectedInvoice.id}?tab=${activeTab}`)}
            onAction={handleAction}
            headingRef={previewHeadingRef}
          />
        ) : null}
      </div>

      <InvoiceActionDialogs invoices={invoices} />
    </div>
  );
}
