import { useState } from "react";
import { ResponsiveLine } from "@nivo/line";
import baseTokens from "@sage/design-tokens/js/base/es6";
import { IconArrowRight } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Option, Select } from "carbon-react/lib/components/select";
import {
  VAT_FORECAST_TAX_YEARS,
  type VatForecastTaxYear,
  type VatForecastTaxYearId,
} from "../../data/vatForecastData";
import ShellIcon from "../product-shell/ShellIcon";
import "./tax-year-forecast.css";

const chartYAxisInset = Number.parseFloat(baseTokens.spacing600);

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(value);
}

function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function forecastTotal(taxYear: VatForecastTaxYear) {
  return taxYear.points.reduce((total, point) => total + point.amount, 0);
}

function VatForecastChart({ taxYear }: { taxYear: VatForecastTaxYear }) {
  const marker = taxYear.forecastStartsAt
    ? [
        {
          axis: "x" as const,
          value: taxYear.forecastStartsAt,
          legend: "Forecast",
          legendOrientation: "horizontal" as const,
          legendPosition: "top-right" as const,
          lineStyle: {
            stroke: "var(--colorsUtilityMajor200)",
            strokeWidth: 1,
            strokeDasharray: "4 4",
          },
          textStyle: {
            fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
            fontFamily: "var(--fontFamily)",
            fontSize: 12,
          },
        },
      ]
    : [];

  return (
    <div
      className="tax-year-forecast__chart-plot"
      role="img"
      aria-label={`VAT return history and forecast for tax year ${taxYear.label}, totaling ${formatCurrency(forecastTotal(taxYear))}`}
    >
      <ResponsiveLine
        data={[
          {
            id: "VAT liability",
            data: taxYear.points.map((point) => ({
              x: point.period,
              y: point.amount,
              status: point.status,
            })),
          },
        ]}
        colors={["var(--colorsActionMajor500)"]}
        margin={{ top: 24, right: 8, bottom: 28, left: chartYAxisInset }}
        xScale={{ type: "point" }}
        yScale={{ type: "linear", min: "auto", max: "auto", stacked: false }}
        axisTop={null}
        axisRight={null}
        axisBottom={{ tickSize: 0, tickPadding: 10 }}
        axisLeft={{
          tickSize: 0,
          tickPadding: 8,
          tickValues: 3,
          format: (value) => formatCompactCurrency(Number(value)),
        }}
        markers={marker}
        enableGridX={false}
        enableArea
        areaOpacity={0.08}
        curve="monotoneX"
        lineWidth={2}
        pointSize={0}
        useMesh
        tooltip={({ point }) => (
          <div className="tax-year-forecast__chart-tooltip">
            <span>
              {String(point.data.x)} · {point.data.status === "forecast" ? "Forecast" : "Actual"}
            </span>
            <strong>{formatCurrency(Number(point.data.y))}</strong>
          </div>
        )}
        theme={{
          axis: {
            ticks: {
              text: {
                fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
                fontFamily: "var(--fontFamily)",
                fontSize: 12,
              },
            },
          },
          grid: {
            line: { stroke: "var(--colorsUtilityMajor075)", strokeWidth: 1 },
          },
        }}
      />
    </div>
  );
}
/** VAT adaptation of the ai-accounting BankAccountSummary card and chart. */
export default function TaxYearForecast() {
  const [taxYearId, setTaxYearId] = useState<VatForecastTaxYearId>("2026-27");
  const taxYear = VAT_FORECAST_TAX_YEARS.find(({ id }) => id === taxYearId)
    ?? VAT_FORECAST_TAX_YEARS[0];
  const total = forecastTotal(taxYear);
  const average = total / taxYear.points.length;

  return (
    <section className="tax-year-forecast" aria-labelledby="tax-year-forecast-title">
      <div className="tax-year-forecast__figures">
        <dl className="tax-year-forecast__metrics">
          <div className="tax-year-forecast__metric tax-year-forecast__metric--primary">
            <dt id="tax-year-forecast-title">Tax year forecast</dt>
            <dd>{formatCurrency(total)}</dd>
          </div>
          <div className="tax-year-forecast__metric">
            <dt>Average per return</dt>
            <dd>{formatCurrency(average)}</dd>
          </div>
        </dl>

        <section className="tax-year-forecast__insight" aria-labelledby="tax-year-forecast-insight-title">
          <div className="tax-year-forecast__insight-copy">
            <h3 id="tax-year-forecast-insight-title">Forecast insight</h3>
            <p>{taxYear.insight}</p>
          </div>
          <ButtonNext variantType="secondary" size="small">
            <span className="tax-year-forecast__action-label">
              Open Copilot analysis
              <ShellIcon icon={IconArrowRight} size={14} />
            </span>
          </ButtonNext>
        </section>
      </div>

      <div className="tax-year-forecast__chart-panel">
        <div className="tax-year-forecast__chart-toolbar">
          <div className="tax-year-forecast__chart-heading">
            <h3>VAT return history &amp; forecast</h3>
            <p>{taxYear.dateRange}</p>
          </div>
          <div className="tax-year-forecast__range-select">
            <span className="tax-year-forecast__range-select-sizer" aria-hidden="true">
              {taxYear.label}
            </span>
            <Select
              id="vat-forecast-tax-year"
              name="vat-forecast-tax-year"
              aria-label="Tax year"
              value={taxYearId}
              size="small"
              transparent
              onChange={(event) => {
                setTaxYearId(event.target.value as VatForecastTaxYearId);
              }}
            >
              {VAT_FORECAST_TAX_YEARS.map((option) => (
                <Option key={option.id} text={option.label} value={option.id} />
              ))}
            </Select>
          </div>
        </div>
        <VatForecastChart taxYear={taxYear} />
      </div>
    </section>
  );
}
