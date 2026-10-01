import Typography from "carbon-react/lib/components/typography";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import { ResponsiveLine } from "@nivo/line";
import type { CSSProperties } from "react";
import type { BusinessHealthDocument } from "../../data/businessHealthData";

const CHART_LINE_COLOR = "var(--colorsActionMajor500)";

type BusinessHealthBriefingContentProps = {
  health: BusinessHealthDocument;
  /** Accessible name for the briefing article. */
  ariaLabel: string;
};

/**
 * Shared daily briefing body — used by the Copilot side canvas and the
 * page-level Daily Briefing workspace (same pattern as Split).
 */
export function BusinessHealthBriefingContent({
  health,
  ariaLabel,
}: BusinessHealthBriefingContentProps) {
  const maxRevenue = Math.max(...health.revenueDays.map((day) => day.amountValue), 1);

  return (
    <article className="sage-copilot-health" aria-label={ariaLabel}>
      <header className="sage-copilot-health__intro">
        <Typography variant="p" as="p" margin={0}>
          {health.summary}
        </Typography>
      </header>

      <section className="sage-copilot-health__kpi-grid" aria-label="At a glance">
        {health.kpis.map((kpi) => (
          <div key={kpi.id} className="sage-copilot-health__kpi">
            <p className="sage-copilot-health__kpi-label">{kpi.label}</p>
            <p className="sage-copilot-health__kpi-value">{kpi.value}</p>
            <p className="sage-copilot-health__kpi-hint">{kpi.hint}</p>
          </div>
        ))}
      </section>

      <section className="sage-copilot-health__section" aria-labelledby="health-cash-heading">
        <div className="sage-copilot-health__section-head">
          <Typography id="health-cash-heading" variant="h4" as="h3" margin={0}>
            Cash
          </Typography>
          <span className="sage-copilot-health__section-total">{health.totalCash}</span>
        </div>
        <div className="sage-copilot-health__chart-plot" aria-label="Cash over the last 7 days">
          <ResponsiveLine
            data={health.cashTrend}
            colors={[CHART_LINE_COLOR]}
            margin={{ top: 16, right: 16, bottom: 32, left: 48 }}
            xScale={{ type: "point" }}
            yScale={{ type: "linear", min: "auto", max: "auto", stacked: false, reverse: false }}
            axisTop={null}
            axisRight={null}
            axisBottom={{ tickSize: 0, tickPadding: 10, tickRotation: 0 }}
            axisLeft={{
              tickSize: 0,
              tickPadding: 10,
              tickValues: 3,
              format: (value) => `£${(Number(value) / 1000).toFixed(0)}k`,
            }}
            enableArea
            areaOpacity={0.12}
            pointSize={6}
            pointColor={{ theme: "background" }}
            pointBorderWidth={2}
            pointBorderColor={{ from: "serieColor" }}
            useMesh
            tooltip={({ point }) => (
              <div className="sage-copilot-health__tooltip">
                <strong>{point.data.xFormatted ?? point.data.x}</strong>
                <span>£{Number(point.data.y).toLocaleString("en-GB")}</span>
              </div>
            )}
            theme={{
              axis: {
                ticks: {
                  text: {
                    fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
                    fontFamily: '"Sage UI", sans-serif',
                    fontSize: 12,
                  },
                },
              },
            }}
          />
        </div>
        <ul className="sage-copilot-health__rows" aria-label="Bank accounts">
          {health.bankAccounts.map((account) => (
            <li key={account.id} className="sage-copilot-health__row">
              <span className="sage-copilot-health__row-name">{account.name}</span>
              <span className="sage-copilot-health__row-amount">{account.balance}</span>
              <span className="sage-copilot-health__row-meta">
                {account.reconciliationStatus}
                {account.unreconciledCount > 0
                  ? ` · ${account.unreconciledCount} to match`
                  : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sage-copilot-health__section" aria-labelledby="health-sales-heading">
        <div className="sage-copilot-health__section-head">
          <Typography id="health-sales-heading" variant="h4" as="h3" margin={0}>
            Sales this week
          </Typography>
          <span className="sage-copilot-health__section-total">{health.weekTurnover}</span>
        </div>
        <p className="sage-copilot-health__sub">
          Month to date {health.monthToDateRevenue} · target {health.monthToDateTarget} (
          {health.monthToDateVariance})
        </p>
        <ul className="sage-copilot-health__bars" aria-label="Daily sales">
          {health.revenueDays.map((day) => (
            <li
              key={day.id}
              className={[
                "sage-copilot-health__bar-row",
                day.isToday ? "sage-copilot-health__bar-row--today" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="sage-copilot-health__bar-label">{day.label}</span>
              <div className="sage-copilot-health__bar-track">
                <div
                  className="sage-copilot-health__bar-fill"
                  style={
                    {
                      "--health-bar-pct": `${(day.amountValue / maxRevenue) * 100}%`,
                    } as CSSProperties
                  }
                />
              </div>
              <span className="sage-copilot-health__bar-value">{day.amount}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sage-copilot-health__section" aria-labelledby="health-ar-heading">
        <div className="sage-copilot-health__section-head">
          <Typography id="health-ar-heading" variant="h4" as="h3" margin={0}>
            Overdue invoices
          </Typography>
          <span className="sage-copilot-health__section-total">{health.totalOverdue}</span>
        </div>
        <div className="sage-copilot-health__table">
          <FlatTable colorTheme="transparent-base" aria-label="Overdue customer invoices">
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Customer</FlatTableHeader>
                <FlatTableHeader>Invoice</FlatTableHeader>
                <FlatTableHeader>Days</FlatTableHeader>
                <FlatTableHeader>Outstanding</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {health.customersToChase.map((row) => (
                <FlatTableRow key={row.id}>
                  <FlatTableCell>{row.customer}</FlatTableCell>
                  <FlatTableCell>{row.invoiceId}</FlatTableCell>
                  <FlatTableCell align="right">{row.daysOverdue}</FlatTableCell>
                  <FlatTableCell align="right">{row.outstanding}</FlatTableCell>
                </FlatTableRow>
              ))}
            </FlatTableBody>
          </FlatTable>
        </div>
      </section>

      <section className="sage-copilot-health__section" aria-labelledby="health-ap-heading">
        <div className="sage-copilot-health__section-head">
          <Typography id="health-ap-heading" variant="h4" as="h3" margin={0}>
            Bills due this week
          </Typography>
          <span className="sage-copilot-health__section-total">
            {health.totalPayablesDueSoon}
          </span>
        </div>
        <ul className="sage-copilot-health__rows" aria-label="Supplier bills due">
          {health.payablesDueSoon.map((bill) => (
            <li key={bill.id} className="sage-copilot-health__row">
              <span className="sage-copilot-health__row-name">{bill.supplier}</span>
              <span className="sage-copilot-health__row-amount">{bill.amount}</span>
              <span className="sage-copilot-health__row-meta">Due {bill.dueDate}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sage-copilot-health__section" aria-labelledby="health-vat-heading">
        <div className="sage-copilot-health__section-head">
          <Typography id="health-vat-heading" variant="h4" as="h3" margin={0}>
            Upcoming VAT return
          </Typography>
        </div>
        <div className="sage-copilot-health__vat">
          <div className="sage-copilot-health__vat-copy">
            <Typography variant="b" as="p" margin={0}>
              {health.vatPeriodLabel}
            </Typography>
            <p className="sage-copilot-health__sub">
              Due to HMRC by {health.vatDueDate} · {health.vatDaysLeft}
            </p>
          </div>
          <span className="sage-copilot-health__vat-amount">{health.vatNetDue}</span>
        </div>
      </section>
    </article>
  );
}
