import baseTokens from "@sage/design-tokens/js/base/es6";
import { formatDDMMM, mockAddDays, mockNow } from "../../utils/mockDates";
import { forecastPeriodDays } from "../../data/businessSnapshotData";

export const chartTickSize = Number.parseFloat(baseTokens.fontSizes050);
export const chartTickLineHeight = Number.parseFloat(baseTokens.fontSizes100);

export const businessSnapshotChartTheme = {
  axis: {
    ticks: {
      text: {
        fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
        fontFamily: "var(--fontFamily)",
        fontSize: chartTickSize,
      },
    },
    legend: {
      text: {
        fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
        fontFamily: "var(--fontFamily)",
        fontSize: chartTickSize,
      },
    },
  },
  grid: {
    line: {
      stroke: "var(--colorsUtilityMajor050)",
      strokeWidth: Number.parseFloat(baseTokens.borderWidth100),
    },
  },
} as const;

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: "compact",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatForecastPeriodDate(label: string): string {
  return formatDDMMM(mockAddDays(mockNow(), forecastPeriodDays(label)));
}

export function formatForecastPeriodDescription(label: string): string {
  const dateLabel = formatForecastPeriodDate(label);
  if (label === "Now") return `Today · ${dateLabel}`;
  return `${label} · ${dateLabel}`;
}
