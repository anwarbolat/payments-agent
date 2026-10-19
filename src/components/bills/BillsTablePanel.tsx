import { useMemo, useRef } from "react";
import Pager from "carbon-react/lib/components/pager";
import Typography from "carbon-react/lib/components/typography";
import {
  BILLS_EMPTY_TAB_COPY,
  BILLS_LIST_PAGE_SIZE_OPTIONS,
  BILLS_TABS,
  formatBillGbp,
  getBillsForTab,
  type BillListItem,
  type BillsListTabId,
} from "../../data/billsPageData";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import EntityListTable from "../list-page/EntityListTable";
import type {
  EntityListColumn,
  EntityListRow,
} from "../../data/entityListPagesData";
import "../list-page/list-page.css";

const COLUMNS_BY_TAB: Record<BillsListTabId, EntityListColumn[]> = {
  drafts: [
    { id: "reference", label: "Bill" },
    { id: "supplier", label: "Supplier" },
    { id: "billDate", label: "Bill date" },
    { id: "dueDate", label: "Due date" },
    { id: "state", label: "Status" },
    { id: "total", label: "Total", align: "right" },
  ],
  "for-approval": [
    { id: "reference", label: "Bill" },
    { id: "supplier", label: "Supplier" },
    { id: "billDate", label: "Bill date" },
    { id: "approvalOwner", label: "Approver" },
    { id: "dueDate", label: "Due date" },
    { id: "total", label: "Total", align: "right" },
  ],
  "for-payment": [
    { id: "reference", label: "Bill" },
    { id: "supplier", label: "Supplier" },
    { id: "dueDate", label: "Due date" },
    { id: "state", label: "Payment status" },
    { id: "total", label: "Total", align: "right" },
  ],
  history: [
    { id: "reference", label: "Bill" },
    { id: "supplier", label: "Supplier" },
    { id: "billDate", label: "Bill date" },
    { id: "paidDate", label: "Paid date" },
    { id: "total", label: "Total", align: "right" },
  ],
};

function billMatchesSearch(bill: BillListItem, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  return [
    bill.reference,
    bill.supplier,
    bill.billDate,
    bill.dueDate,
    bill.paidDate ?? "",
    bill.approvalOwner ?? "",
    bill.state,
    formatBillGbp(bill.totalGbp),
  ].some((value) => value.toLowerCase().includes(normalizedQuery));
}

function toTableRow(bill: BillListItem): EntityListRow {
  return {
    id: bill.id,
    tabIds: [bill.status],
    cells: {
      reference: bill.reference,
      supplier: bill.supplier,
      billDate: bill.billDate,
      dueDate: bill.dueDate,
      paidDate: bill.paidDate ?? "—",
      approvalOwner: bill.approvalOwner ?? "—",
      state: bill.state,
      total: formatBillGbp(bill.totalGbp),
    },
  };
}

type BillsTablePanelProps = {
  tabId: BillsListTabId;
  page: number;
  pageSize: number;
  searchQuery: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export default function BillsTablePanel({
  tabId,
  page,
  pageSize,
  searchQuery,
  onPageChange,
  onPageSizeChange,
}: BillsTablePanelProps) {
  const filteredBills = useMemo(
    () => getBillsForTab(tabId).filter((bill) => billMatchesSearch(bill, searchQuery)),
    [searchQuery, tabId],
  );
  const lastPage = Math.max(1, Math.ceil(filteredBills.length / pageSize));
  const visiblePage = Math.min(page, lastPage);
  const pageStart = (visiblePage - 1) * pageSize;
  const rows = filteredBills
    .slice(pageStart, pageStart + pageSize)
    .map(toTableRow);
  const pagerRef = useRef<HTMLDivElement>(null);
  usePagerTablerIcons(pagerRef, visiblePage, lastPage);

  const tabLabel = BILLS_TABS.find((tab) => tab.id === tabId)?.label ?? "Bills";
  const empty = BILLS_EMPTY_TAB_COPY[tabId];
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="bills-table-panel">
      {filteredBills.length === 0 ? (
        <div className="list-page__empty">
          <Typography variant="h3" as="h2" mb={1}>
            {hasSearch ? "No matching bills" : empty.title}
          </Typography>
          <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
            {hasSearch ? "Try a different search term." : empty.body}
          </Typography>
        </div>
      ) : (
        <>
          <EntityListTable
            caption={`${tabLabel} bills list`}
            columns={COLUMNS_BY_TAB[tabId]}
            rows={rows}
          />

          {filteredBills.length > pageSize ? (
            <div ref={pagerRef} className="list-page__pager">
              <Pager
                currentPage={visiblePage}
                totalRecords={filteredBills.length}
                pageSize={pageSize}
                pageSizeSelectionOptions={BILLS_LIST_PAGE_SIZE_OPTIONS}
                onPagination={(nextPage, nextPageSize) => {
                  onPageChange(nextPage);
                  onPageSizeChange(nextPageSize);
                }}
                showPageSizeSelection
                showTotalRecords
                size="small"
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
