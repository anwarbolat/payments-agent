// url=https://www.figma.com/design/AX6o54r43Mu0L7ivjZPJ5A/Fusion-DS-Patterns?node-id=8936-34815
// source=src/components/bulk-actions/BulkActionsBar.tsx
// component=BulkActionsBar
import figma from "figma";

const instance = figma.selectedInstance;
const hasPagination = instance.getEnum("table with pagination", {
  off: "false",
  on: "true",
});

// Screen size is intentionally omitted: the code component responds through
// its token-based media queries rather than exposing viewport size as a prop.
export default {
  example: figma.code`
    <BulkActionsBar
      actions={bulkActions}
      allItemsSelected={allItemsSelected}
      allPageItemsSelected={allPageItemsSelected}
      hasPagination={${hasPagination}}
      pageItemCount={visibleTransactionIds.length}
      selectedCount={selectedTransactionIds.size}
      totalCount={allTransactionIds.length}
      onClearSelection={clearSelection}
      onClose={closeBulkActions}
      onSelectAllItems={selectAllItems}
      onSelectPageItems={selectPageItems}
    />
  `,
  imports: [
    'import BulkActionsBar from "./components/bulk-actions/BulkActionsBar"',
  ],
  id: "fusion-bulk-actions-bar",
  metadata: {
    nestable: false,
  },
};
