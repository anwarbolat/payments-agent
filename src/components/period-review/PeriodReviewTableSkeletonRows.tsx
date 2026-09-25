import Preview from "carbon-react/lib/components/preview";
import {
  FlatTableCell,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";

const SKELETON_ROW_COUNT = 8;

/** Carbon loading previews shaped to match the Period Review table columns. */
export default function PeriodReviewTableSkeletonRows() {
  return Array.from({ length: SKELETON_ROW_COUNT }, (_, rowIndex) => (
    <FlatTableRow
      key={`period-review-loading-row-${rowIndex}`}
      aria-hidden="true"
      data-role="period-review-loading-row"
    >
      <FlatTableCell><Preview loading width="var(--sizing200)" /></FlatTableCell>
      <FlatTableCell><Preview loading width="65%" /></FlatTableCell>
      <FlatTableCell><Preview loading width={rowIndex % 2 === 0 ? "82%" : "68%"} /></FlatTableCell>
      <FlatTableCell data-role="period-review-skeleton-end"><Preview loading width="58%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="35%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="72%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="62%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="70%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="55%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="48%" /></FlatTableCell>
      <FlatTableCell><Preview loading width="64%" /></FlatTableCell>
      <FlatTableCell data-role="period-review-skeleton-end"><Preview loading width="72%" /></FlatTableCell>
      <FlatTableCell data-role="period-review-skeleton-centre"><Preview loading width="var(--sizing200)" /></FlatTableCell>
    </FlatTableRow>
  ));
}
