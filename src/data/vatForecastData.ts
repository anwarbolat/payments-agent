// MOCK DATA — replace with real API responses

export type VatForecastPoint = {
  period: string;
  amount: number;
  status: "actual" | "forecast";
};

export type VatForecastTaxYear = {
  id: string;
  label: string;
  dateRange: string;
  insight: string;
  points: VatForecastPoint[];
  forecastStartsAt?: string;
};

export const VAT_FORECAST_TAX_YEARS: VatForecastTaxYear[] = [
  {
    id: "2026-27",
    label: "2026/27",
    dateRange: "6 April 2026 to 5 April 2027",
    insight:
      "VAT is forecast to rise 11% by the October–December return as sales grow. It should peak at £17,180 before easing in early 2027.",
    forecastStartsAt: "Jul–Sep",
    points: [
      { period: "Apr–Jun", amount: 15_470, status: "actual" },
      { period: "Jul–Sep", amount: 16_320, status: "forecast" },
      { period: "Oct–Dec", amount: 17_180, status: "forecast" },
      { period: "Jan–Mar", amount: 15_930, status: "forecast" },
    ],
  },
  {
    id: "2025-26",
    label: "2025/26",
    dateRange: "6 April 2025 to 5 April 2026",
    insight:
      "VAT liability rose across the year as sales increased, finishing 9% above the previous tax year.",
    points: [
      { period: "Apr–Jun", amount: 13_860, status: "actual" },
      { period: "Jul–Sep", amount: 14_230, status: "actual" },
      { period: "Oct–Dec", amount: 14_780, status: "actual" },
      { period: "Jan–Mar", amount: 15_040, status: "actual" },
    ],
  },
  {
    id: "2024-25",
    label: "2024/25",
    dateRange: "6 April 2024 to 5 April 2025",
    insight:
      "VAT liability increased steadily through the year, with the strongest return in January–March.",
    points: [
      { period: "Apr–Jun", amount: 12_460, status: "actual" },
      { period: "Jul–Sep", amount: 13_120, status: "actual" },
      { period: "Oct–Dec", amount: 13_680, status: "actual" },
      { period: "Jan–Mar", amount: 13_970, status: "actual" },
    ],
  },
];

export type VatForecastTaxYearId = (typeof VAT_FORECAST_TAX_YEARS)[number]["id"];

