import { useState } from "react";
import Box from "carbon-react/lib/components/box";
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
  formatBankAmount,
  type BankReviewTransaction,
} from "../../data/bankReviewWorkflowData";

const DEFAULT_PAGE_SIZE = 15;

const PAGE_SIZE_OPTIONS = [
  { id: "15", name: 15 },
  { id: "25", name: 25 },
  { id: "50", name: 50 },
];

type BankReviewTransactionTableProps = {
  caption: string;
  transactions: BankReviewTransaction[];
};

/** Bank feed lines behind the current question — paginated once past one screenful */
export function BankReviewTransactionTable({
  caption,
  transactions,
}: BankReviewTransactionTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const showPager = transactions.length > DEFAULT_PAGE_SIZE;
  const visibleTransactions = showPager
    ? transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : transactions;

  return (
    <section className="sage-copilot-bank-review__lines" aria-label={caption}>
      <div className="sage-copilot-bank-review__table-block sage-copilot-bank-review__table-block--transactions">
        <FlatTable caption={caption} colorTheme="light" size="medium">
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader>Date</FlatTableHeader>
              <FlatTableHeader>Description</FlatTableHeader>
              <FlatTableHeader>Category</FlatTableHeader>
              <FlatTableHeader>Status</FlatTableHeader>
              <FlatTableHeader align="right">Amount</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {visibleTransactions.map((transaction) => (
              <FlatTableRow key={transaction.id}>
                <FlatTableCell>{transaction.date}</FlatTableCell>
                <FlatTableCell>{transaction.description}</FlatTableCell>
                <FlatTableCell>{transaction.category}</FlatTableCell>
                <FlatTableCell>{transaction.status}</FlatTableCell>
                <FlatTableCell align="right">
                  {formatBankAmount(transaction.amountValue)}
                </FlatTableCell>
              </FlatTableRow>
            ))}
          </FlatTableBody>
        </FlatTable>
      </div>

      {showPager ? (
        <Box marginTop="16px">
          <Pager
            currentPage={currentPage}
            totalRecords={transactions.length}
            pageSize={pageSize}
            onPagination={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
            showPageSizeSelection
            pageSizeSelectionOptions={PAGE_SIZE_OPTIONS}
            showPageSizeLabelAfter
            smallScreenBreakpoint="768px"
          />
        </Box>
      ) : null}
    </section>
  );
}
