import baseTokens from "@sage/design-tokens/js/base/es6";

export const chartTickSize = Number.parseFloat(baseTokens.fontSizes050);

export const businessSnapshotChartTheme = {
  axis: {
    ticks: {
      text: {
        fill: "var(--colorsUtilityYin055)",
        fontFamily: "var(--fontFamily)",
        fontSize: chartTickSize,
      },
    },
    legend: {
      text: {
        fill: "var(--colorsUtilityYin055)",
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
