import type { EntityListRow, EntityListSortType } from "../data/entityListPagesData";

export type EntityListSortDirection = "asc" | "desc";

/** First click matches Invoices: amounts high-to-low, names and dates A–Z / oldest first. */
export function initialSortDirection(sortType: EntityListSortType): EntityListSortDirection {
  return sortType === "number" ? "desc" : "asc";
}

function sortValue(row: EntityListRow, columnId: string): string | number | null {
  if (row.sortValues && columnId in row.sortValues) {
    return row.sortValues[columnId] ?? null;
  }
  return row.cells[columnId] ?? "";
}

/**
 * Compare two list rows for one column.
 * Missing values stay at the bottom in either direction.
 */
export function compareEntityListRows(
  left: EntityListRow,
  right: EntityListRow,
  columnId: string,
  direction: EntityListSortDirection,
): number {
  const leftValue = sortValue(left, columnId);
  const rightValue = sortValue(right, columnId);
  const leftMissing = leftValue === null || leftValue === "";
  const rightMissing = rightValue === null || rightValue === "";

  if (leftMissing || rightMissing) {
    if (leftMissing && rightMissing) return left.id.localeCompare(right.id, "en-GB");
    return leftMissing ? 1 : -1;
  }

  const multiplier = direction === "asc" ? 1 : -1;
  if (typeof leftValue === "number" && typeof rightValue === "number") {
    const difference = leftValue - rightValue;
    if (difference !== 0) return difference * multiplier;
  } else {
    const difference = String(leftValue).localeCompare(String(rightValue), "en-GB", {
      numeric: true,
      sensitivity: "base",
    });
    if (difference !== 0) return difference * multiplier;
  }

  return left.id.localeCompare(right.id, "en-GB");
}
