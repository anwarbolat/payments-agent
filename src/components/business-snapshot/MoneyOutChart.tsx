import { ResponsiveBar } from "@nivo/bar";
import baseTokens from "@sage/design-tokens/js/base/es6";
import type { BusinessSnapshotDueBar } from "../../data/businessSnapshotData";
import {
  businessSnapshotChartTheme,
  formatCompactCurrency,
  formatCurrency,
} from "./businessSnapshotChartShared";

const chartMargin = {
  top: Number.parseFloat(baseTokens.spacing200),
  right: Number.parseFloat(baseTokens.spacing150),
  bottom: Number.parseFloat(baseTokens.spacing500),
  left:
    Number.parseFloat(baseTokens.spacing800) + Number.parseFloat(baseTokens.spacing200),
};

const MONEY_OUT_BAR_COLORS: Record<BusinessSnapshotDueBar["variant"], string> = {
  overdue: "var(--colorsUtilityYin090)",
  "next-7": "var(--colorsActionMinor500)",
  "next-8-14": "var(--colorsActionMinor400)",
  "next-15-30": "var(--colorsUtilityMajor100)",
};

type MoneyOutChartDatum = {
  label: string;
  amount: number;
  variant: BusinessSnapshotDueBar["variant"];
};

type MoneyOutChartProps = {
  dueBuckets: BusinessSnapshotDueBar[];
};

export default function MoneyOutChart({ dueBuckets }: MoneyOutChartProps) {
  const data: MoneyOutChartDatum[] = dueBuckets.map(({ label, amount, variant }) => ({
    label,
    amount,
    variant,
  }));

  return (
    <div
      className="business-snapshot-panel__chart business-snapshot-panel__chart--money-out"
      role="img"
      aria-label={`Payments due chart. ${dueBuckets
        .map(({ label, amount }) => `${label}: ${formatCurrency(amount)}`)
        .join(". ")}.`}
    >
      <ResponsiveBar<MoneyOutChartDatum>
        data={data}
        keys={["amount"]}
        indexBy="label"
        layout="horizontal"
        margin={chartMargin}
        padding={0.3}
        valueScale={{ type: "linear", min: 0, max: "auto" }}
        colors={(datum) => MONEY_OUT_BAR_COLORS[datum.data.variant]}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing100),
          tickValues: 3,
          format: (value) => formatCompactCurrency(Number(value)),
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing125),
        }}
        enableGridY={false}
        enableLabel={false}
        animate={false}
        tooltip={({ indexValue, value }) => (
          <div className="business-snapshot-panel__chart-tooltip">
            <span>{String(indexValue)}</span>
            <strong>{formatCurrency(Number(value))}</strong>
          </div>
        )}
        theme={businessSnapshotChartTheme}
      />
    </div>
  );
}
