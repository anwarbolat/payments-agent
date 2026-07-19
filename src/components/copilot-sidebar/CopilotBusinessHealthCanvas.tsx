import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import { ResponsiveLine } from "@nivo/line";
import { useState, type CSSProperties } from "react";
import { ChevronLeft, Maximize2, Minimize2, PanelRightClose, Pause, Play } from "lucide-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { CopilotMessage } from "./types";
import { CopilotBusinessHealthCanvasSkeleton } from "./CopilotBusinessHealthCanvasSkeleton";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";

const CANVAS_ACTION_ICON_SIZE = 16;
const CHART_LINE_COLOR = "var(--colorsUtilityYin065)";

type CopilotBusinessHealthCanvasProps = {
  message: CopilotMessage;
  isMobile: boolean;
  isFullScreen: boolean;
  chatPosition: "left" | "right";
  isCanvasLoading: boolean;
  onBackToChat: () => void;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  chatColumnWidthPx?: number;
  onChatColumnWidthChange?: (widthPx: number) => void;
};

/**
 * Canvas dashboard for a daily business-health brief.
 * Surfaces cash, bank rec, turnover, debtors to chase, payables, and VAT at a glance.
 */
export function CopilotBusinessHealthCanvas({
  message,
  isMobile,
  isFullScreen,
  chatPosition,
  isCanvasLoading,
  onBackToChat,
  onMinimise,
  onExpand,
  onHide,
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  onChatColumnWidthChange,
}: CopilotBusinessHealthCanvasProps) {
  const health = message.businessHealth;
  if (!health) {
    return null;
  }

  const maxRevenue = Math.max(...health.revenueDays.map((day) => day.amountValue), 1);

  // PROTOTYPE: audio playback is simulated — wire to a real text-to-speech / audio brief endpoint
  const [isPlaying, setIsPlaying] = useState(false);
  const handleTogglePlay = () => setIsPlaying((playing) => !playing);

  return (
    <div
      className="sage-copilot-invoice-canvas sage-copilot-health-canvas"
      data-mobile={isMobile ? "true" : "false"}
    >
      {!isMobile && !isFullScreen && onChatColumnWidthChange ? (
        <CanvasResizeHandle
          chatColumnWidthPx={chatColumnWidthPx}
          onChatColumnWidthChange={onChatColumnWidthChange}
          edge={chatPosition === "right" ? "right" : "left"}
        />
      ) : null}
      {isMobile ? (
        <div className="sage-copilot-invoice-canvas__mobile-back">
          <ButtonNext
            variant="default"
            variantType="subtle"
            size="small"
            onClick={onBackToChat}
            aria-label="Back to chat"
          >
            <ShellIcon icon={ChevronLeft} size={CANVAS_ACTION_ICON_SIZE} />
            Back to chat
          </ButtonNext>
        </div>
      ) : null}
      <div
        className="sage-copilot-canvas sage-copilot-invoice-canvas__panel"
        data-mobile={isMobile ? "true" : "false"}
        data-fullscreen={isFullScreen ? "true" : "false"}
        data-chat-position={chatPosition}
      >
        {isCanvasLoading ? (
          <CopilotBusinessHealthCanvasSkeleton />
        ) : (
          <>
            <div className="sage-copilot-invoice-canvas__header">
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h2" as="h2" margin={0}>
                  {message.canvasTitle}
                </Typography>
                {!isMobile ? (
                  <Box display="flex" gap="8px">
                    <ButtonNext
                      variant="default"
                      variantType="secondary"
                      size="small"
                      onClick={handleTogglePlay}
                      aria-label={
                        isPlaying
                          ? "Pause the audio health brief"
                          : "Play the audio health brief"
                      }
                      aria-pressed={isPlaying}
                    >
                      {isPlaying ? "Pause" : "Listen"}
                      <ShellIcon icon={isPlaying ? Pause : Play} size={CANVAS_ACTION_ICON_SIZE} />
                    </ButtonNext>
                    {isFullScreen ? (
                      <ButtonNext
                        variant="default"
                        variantType="subtle"
                        size="small"
                        aria-label="Minimise canvas"
                        onClick={onMinimise}
                      >
                        <ShellIcon icon={Minimize2} size={CANVAS_ACTION_ICON_SIZE} />
                      </ButtonNext>
                    ) : (
                      <ButtonNext
                        variant="default"
                        variantType="subtle"
                        size="small"
                        aria-label="Expand canvas to full screen"
                        onClick={onExpand}
                      >
                        <ShellIcon icon={Maximize2} size={CANVAS_ACTION_ICON_SIZE} />
                      </ButtonNext>
                    )}
                    <ButtonNext
                      variant="default"
                      variantType="subtle"
                      size="small"
                      aria-label="Hide canvas"
                      onClick={onHide}
                    >
                      <ShellIcon icon={PanelRightClose} size={CANVAS_ACTION_ICON_SIZE} />
                    </ButtonNext>
                  </Box>
                ) : null}
              </Box>
            </div>

            <div className="sage-copilot-invoice-canvas__body sage-copilot-health-canvas__body">
              <article
                className="sage-copilot-health"
                aria-label={`Daily health brief for ${health.briefDate}`}
              >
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
                      areaOpacity={0.06}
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
                          ticks: { text: { fontFamily: '"Sage UI", sans-serif', fontSize: 12 } },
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
                    <span className="sage-copilot-health__section-total">{health.todayTurnover}</span>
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

                <section className="sage-copilot-health__section" aria-label="VAT return">
                  <div className="sage-copilot-health__vat">
                    <div className="sage-copilot-health__vat-copy">
                      <div className="sage-copilot-health__vat-top">
                        <Typography variant="b" as="p" margin={0}>
                          VAT return · {health.vatPeriodLabel}
                        </Typography>
                        <Pill size="S" pillRole="status">
                          {health.vatStatus}
                        </Pill>
                      </div>
                      <p className="sage-copilot-health__sub">Due to HMRC by {health.vatDueDate}</p>
                    </div>
                    <span className="sage-copilot-health__vat-amount">{health.vatNetDue}</span>
                  </div>
                </section>

                <section className="sage-copilot-health__section" aria-labelledby="health-actions-heading">
                  <Typography id="health-actions-heading" variant="h4" as="h3" margin={0}>
                    Next steps
                  </Typography>
                  <ol className="sage-copilot-health__actions">
                    {health.actions.map((action) => (
                      <li key={action}>{action}</li>
                    ))}
                  </ol>
                </section>
              </article>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
