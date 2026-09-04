import { ResponsiveBar } from "@nivo/bar";
import baseTokens from "@sage/design-tokens/js/base/es6";
import type { BusinessSnapshotAgeingBar } from "../../data/businessSnapshotData";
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

function buildMoneyInScale(amounts: number[]) {
  const peak = Math.max(...amounts, 0);
  const step = peak <= 3_000 ? 500 : 1_000;
  const yMax = Math.ceil(peak / step) * step + step;
  const tickValues = Array.from({ length: Math.floor(yMax / step) + 1 }, (_, index) => index * step);

  return { yMax, tickValues };
}

const MONEY_IN_BAR_COLORS: Record<BusinessSnapshotAgeingBar["variant"], string> = {
  "not-due": "var(--colorsUtilityMajor025)",
  "due-1-30": "var(--colorsActionMinor400)",
  "due-31-60": "var(--colorsUtilityYang100)",
  "due-61-plus": "var(--colorsUtilityYin090)",
};

type MoneyInChartDatum = {
  label: string;
  amount: number;
  variant: BusinessSnapshotAgeingBar["variant"];
};

type MoneyInChartProps = {
  ageing: BusinessSnapshotAgeingBar[];
};

export default function MoneyInChart({ ageing }: MoneyInChartProps) {
  const data: MoneyInChartDatum[] = ageing.map(({ label, amount, variant }) => ({
    label,
    amount,
    variant,
  }));
  const { yMax, tickValues } = buildMoneyInScale(ageing.map(({ amount }) => amount));

  return (
    <div
      className="business-snapshot-panel__chart business-snapshot-panel__chart--money-in"
      role="img"
      aria-label={`Receivables ageing chart. ${ageing
        .map(({ label, amount }) => `${label}: ${formatCurrency(amount)}`)
        .join(". ")}.`}
    >
      <ResponsiveBar<MoneyInChartDatum>
        data={data}
        keys={["amount"]}
        indexBy="label"
        margin={chartMargin}
        padding={0.35}
        valueScale={{ type: "linear", min: 0, max: yMax }}
        colors={(datum) => MONEY_IN_BAR_COLORS[datum.data.variant]}
        borderWidth={1}
        borderColor={(bar) => {
          const { variant } = bar.data.data;
          if (variant === "not-due") return "var(--colorsUtilityMajor300)";
          if (variant === "due-31-60") return "var(--colorsActionMinor500)";
          return "transparent";
        }}
        defs={[
          {
            id: "moneyInHatch",
            type: "patternLines",
            background: "var(--colorsUtilityYang100)",
            color: "var(--colorsActionMinor500)",
            rotation: -45,
            lineWidth: 1.5,
            spacing: 6,
          },
        ]}
        fill={[{ match: { id: "31–60" }, id: "moneyInHatch" }]}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing100),
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing075),
          tickValues,
          format: (value) => formatCompactCurrency(Number(value)),
        }}
        enableGridX={false}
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
