import { ResponsiveLine } from "@nivo/line";
import type { AxisTickProps } from "@nivo/axes";
import type { SVGAttributes } from "react";
import baseTokens from "@sage/design-tokens/js/base/es6";
import type { BusinessSnapshotChartSeries } from "../../data/businessSnapshotData";
import {
  businessSnapshotChartTheme,
  chartTickLineHeight,
  chartTickSize,
  formatCompactCurrency,
  formatCurrency,
  formatForecastPeriodDate,
  formatForecastPeriodDescription,
} from "./businessSnapshotChartShared";

function buildForecastScale(
  currentBalance: number,
  lowPointAmount: number,
  outlookBalance: number,
  safetyBuffer: number,
) {
  const rawMax = Math.max(currentBalance, outlookBalance, safetyBuffer);
  const rawMin = Math.min(lowPointAmount, currentBalance, outlookBalance);
  const yMax = Math.ceil(rawMax / 5_000) * 5_000 + 5_000;
  const yMin = Math.max(0, Math.floor(rawMin / 5_000) * 5_000 - 5_000);
  const step = yMax <= 25_000 ? 5_000 : 10_000;
  const forecastYTickValues = Array.from(
    { length: Math.floor((yMax - yMin) / step) + 1 },
    (_, index) => yMin + index * step,
  );

  return { yMin, yMax, forecastYTickValues };
}

const chartMargin = {
  top: Number.parseFloat(baseTokens.spacing250),
  right: Number.parseFloat(baseTokens.spacing500),
  bottom: Number.parseFloat(baseTokens.spacing600),
  left: Number.parseFloat(baseTokens.spacing500),
};

const chartLineWidth = Number.parseFloat(baseTokens.borderWidth200);
const chartPointSize = Number.parseFloat(baseTokens.spacing100);
const chartPointBorderWidth = Number.parseFloat(baseTokens.borderWidth100);

function formatCompactCurrencyPrecise(amount: number) {
  if (Math.abs(amount) >= 1000) {
    const thousands = amount / 1000;
    const formatted = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toFixed(1);
    return `£${formatted}k`;
  }

  return formatCompactCurrency(amount);
}

function ForecastAxisBottomTick({
  x,
  y,
  lineX,
  lineY,
  textX,
  textY,
  textBaseline,
  textAnchor,
  value,
}: AxisTickProps<string | number>) {
  const periodLabel = String(value);
  const dateLabel = formatForecastPeriodDate(periodLabel);
  const tickStroke = "var(--colorsUtilityMajor075)";
  const tickStrokeWidth = Number.parseFloat(baseTokens.borderWidth100);

  return (
    <g transform={`translate(${x},${y})`}>
      <line
        x1={0}
        x2={lineX}
        y1={0}
        y2={lineY}
        stroke={tickStroke}
        strokeWidth={tickStrokeWidth}
      />
      <text
        transform={`translate(${textX},${textY})`}
        textAnchor={textAnchor as SVGAttributes<SVGTextElement>["textAnchor"]}
        dominantBaseline={textBaseline as SVGAttributes<SVGTextElement>["dominantBaseline"]}
        className="business-snapshot-panel__chart-axis-label"
      >
        <tspan x={0} dy={0}>
          {periodLabel}
        </tspan>
        <tspan x={0} dy={chartTickLineHeight} className="business-snapshot-panel__chart-axis-date">
          {dateLabel}
        </tspan>
      </text>
    </g>
  );
}

type CashForecastChartProps = {
  currentBalance: number;
  lowPointAmount: number;
  outlookBalance: number;
  safetyBuffer: number;
  series: BusinessSnapshotChartSeries[];
};

export default function CashForecastChart({
  currentBalance,
  lowPointAmount,
  outlookBalance,
  safetyBuffer,
  series,
}: CashForecastChartProps) {
  const { yMin, yMax, forecastYTickValues } = buildForecastScale(
    currentBalance,
    lowPointAmount,
    outlookBalance,
    safetyBuffer,
  );

  return (
    <div
      className="business-snapshot-panel__chart business-snapshot-panel__chart--forecast"
      role="img"
      aria-label={`Projected cash balance over 90 days, from ${formatCurrency(currentBalance)} to ${formatCurrency(outlookBalance)}. The forecast low is ${formatCurrency(lowPointAmount)}.`}
    >
      <ResponsiveLine
        data={series}
        colors={["var(--colorsUtilityYin090)"]}
        margin={chartMargin}
        xScale={{ type: "point" }}
        yScale={{
          type: "linear",
          min: yMin,
          max: yMax,
          stacked: false,
        }}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: Number.parseFloat(baseTokens.spacing050),
          tickPadding: Number.parseFloat(baseTokens.spacing100),
          tickValues: ["Now", "+30d", "+60d", "+90d"],
          renderTick: ForecastAxisBottomTick,
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: Number.parseFloat(baseTokens.spacing100),
          tickValues: forecastYTickValues,
          format: (value) => formatCompactCurrency(Number(value)),
        }}
        markers={[
          {
            axis: "y",
            value: safetyBuffer,
            lineStyle: {
              stroke: "var(--colorsSemanticNegative500)",
              strokeWidth: Number.parseFloat(baseTokens.borderWidth100),
              strokeDasharray: `${Number.parseFloat(baseTokens.spacing075)} ${Number.parseFloat(baseTokens.spacing075)}`,
            },
            legend: "Risk floor",
            legendOrientation: "horizontal",
            legendPosition: "right",
            textStyle: {
              fill: "var(--colorsSemanticNegative500)",
              fontFamily: "var(--fontFamily)",
              fontSize: chartTickSize,
            },
          },
        ]}
        defs={[
          {
            id: "forecastAreaFill",
            type: "linearGradient",
            colors: [
              { offset: 0, color: "var(--colorsUtilityMajor025)" },
              { offset: 100, color: "var(--colorsUtilityMajor050)" },
            ],
          },
        ]}
        fill={[{ match: "*", id: "forecastAreaFill" }]}
        enableGridX={false}
        gridYValues={forecastYTickValues}
        enableArea
        areaBaselineValue={yMin}
        areaOpacity={1}
        curve="monotoneX"
        lineWidth={chartLineWidth}
        pointSize={chartPointSize}
        pointColor="var(--colorsUtilityYang100)"
        pointBorderWidth={chartPointBorderWidth}
        pointBorderColor="var(--colorsUtilityYin090)"
        /* Default Nivo order paints markers under the area fill — bring the
           risk floor (and its label) above the fill so it stays visible. */
        layers={[
          "grid",
          "axes",
          "areas",
          "crosshair",
          "lines",
          "points",
          "markers",
          "slices",
          "mesh",
          "legends",
        ]}
        enableCrosshair
        crosshairType="x"
        useMesh
        animate={false}
        tooltip={({ point }) => (
          <div className="business-snapshot-panel__chart-tooltip business-snapshot-panel__chart-tooltip--forecast">
            <div className="business-snapshot-panel__chart-tooltip-row">
              <span className="business-snapshot-panel__chart-tooltip-label">Period</span>
              <span>{formatForecastPeriodDescription(String(point.data.x))}</span>
            </div>
            <div className="business-snapshot-panel__chart-tooltip-row">
              <span className="business-snapshot-panel__chart-tooltip-label">Projected balance</span>
              <strong>{formatCompactCurrencyPrecise(Number(point.data.y))}</strong>
            </div>
          </div>
        )}
        theme={{
          ...businessSnapshotChartTheme,
          crosshair: {
            line: {
              stroke: "var(--colorsUtilityMajor300)",
              strokeWidth: Number.parseFloat(baseTokens.borderWidth100),
              strokeDasharray: `${Number.parseFloat(baseTokens.spacing075)} ${Number.parseFloat(baseTokens.spacing075)}`,
            },
          },
        }}
      />
    </div>
  );
}
