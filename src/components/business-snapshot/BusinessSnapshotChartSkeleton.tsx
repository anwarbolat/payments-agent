import Preview from "carbon-react/lib/components/preview";

type BusinessSnapshotChartSkeletonProps = {
  chartName: string;
  variant: "forecast" | "money-in" | "money-out" | "cash-in-out";
};

export default function BusinessSnapshotChartSkeleton({
  chartName,
  variant,
}: BusinessSnapshotChartSkeletonProps) {
  return (
    <div
      className={`business-snapshot-panel__chart business-snapshot-panel__chart--${variant} business-snapshot-panel__chart--skeleton`}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${chartName}`}
    >
      <Preview loading width="100%" height="100%" shape="rectangle-round" />
    </div>
  );
}
