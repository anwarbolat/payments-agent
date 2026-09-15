import { ResponsiveBar } from "@nivo/bar";
import baseTokens from "@sage/design-tokens/js/base/es6";
import type { BusinessSnapshotCashInOutMonth } from "../../data/businessSnapshotData";
import {
  businessSnapshotChartTheme,
  formatCompactCurrency,
  formatCurrency,
} from "./businessSnapshotChartShared";

const chartMargin = {
  top: Number.parseFloat(baseTokens.spacing150),
  right: Number.parseFloat(baseTokens.spacing150),
  bottom: Number.parseFloat(baseTokens.spacing400),
  left: Number.parseFloat(baseTokens.spacing500),
};

const CASH_IN_OUT_Y_MAX = 30_000;
const CASH_IN_OUT_Y_TICKS = [0, 15_000, 30_000];

type CashInOutChartDatum = BusinessSnapshotCashInOutMonth;

type CashInOutChartProps = {
  months: BusinessSnapshotCashInOutMonth[];
};

function formatAxisCompact(amount: number) {
  if (amount === 0) return "0";
  return formatCompactCurrency(amount);
}

export default function CashInOutChart({ months }: CashInOutChartProps) {
  const data: CashInOutChartDatum[] = months;

  const ariaSummary = months
    .map(
      ({ label, cashIn, cashOut }) =>
        `${label}: cash in ${formatCurrency(cashIn)}, cash out ${formatCurrency(cashOut)}`,
    )
    .join(". ");

  return (
    <div
      className="business-snapshot-panel__chart business-snapshot-panel__chart--cash-in-out"
      role="img"
      aria-label={`Cash in and out by month. ${ariaSummary}.`}
    >
      <ResponsiveBar<CashInOutChartDatum>
        data={data}
        keys={["cashIn", "cashOut"]}
        indexBy="label"
        groupMode="grouped"
        margin={chartMargin}
        padding={0.2}
        innerPadding={2}
        valueScale={{ type: "linear", min: 0, max: CASH_IN_OUT_Y_MAX }}
        colors={({ id }) =>
          id === "cashIn"
            ? "var(--colorsActionMajor500)"
            : "var(--colorsUtilityMajor100)"
        }
        borderWidth={({ id }) => (id === "cashOut" ? 1 : 0)}
        borderColor={({ id }) =>
          id === "cashOut" ? "var(--colorsUtilityMajor300)" : "transparent"
        }
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing100),
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing075),
          tickValues: CASH_IN_OUT_Y_TICKS,
          format: (value) => formatAxisCompact(Number(value)),
        }}
        enableGridX={false}
        enableLabel={false}
        animate={false}
        tooltip={({ id, indexValue, value }) => (
          <div className="business-snapshot-panel__chart-tooltip">
            <span>
              {String(indexValue)} · {id === "cashIn" ? "Cash in" : "Cash out"}
            </span>
            <strong>{formatCurrency(Number(value))}</strong>
          </div>
        )}
        theme={businessSnapshotChartTheme}
      />
    </div>
  );
}
