import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
  FlatTableCheckbox,
} from "carbon-react/lib/components/flat-table";
import Pager from "carbon-react/lib/components/pager";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import { ResponsiveLine } from "@nivo/line";
import { IconChevronLeft, IconArrowsMaximize, IconArrowsMinimize, IconLayoutSidebarRightCollapse } from "@tabler/icons-react";
import { useMemo } from "react";
import ShellIcon from "../product-shell/ShellIcon";
import type { CopilotMessage } from "./types";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";

const CANVAS_ACTION_ICON_SIZE = 16;

type CopilotDataCanvasProps = {
  message: CopilotMessage;
  isMobile: boolean;
  isFullScreen: boolean;
  chatPosition: "left" | "right";
  isCanvasLoading: boolean;
  pagerPage: number;
  onPagerChange: (page: number) => void;
  selectedInvoiceIds: Set<string>;
  onToggleInvoiceSelection: (invoiceId: string, checked: boolean) => void;
  onToggleAllInvoiceSelection: (invoiceIds: string[], checked: boolean) => void;
  onBackToChat: () => void;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  chatColumnWidthPx?: number;
  onChatColumnWidthChange?: (widthPx: number) => void;
};

export function CopilotDataCanvas({
  message,
  isMobile,
  isFullScreen,
  chatPosition,
  isCanvasLoading,
  pagerPage,
  onPagerChange,
  selectedInvoiceIds,
  onToggleInvoiceSelection,
  onToggleAllInvoiceSelection,
  onBackToChat,
  onMinimise,
  onExpand,
  onHide,
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  onChatColumnWidthChange,
}: CopilotDataCanvasProps) {
  const invoiceIds = useMemo(
    () => message.invoices?.map((invoice) => invoice.id) ?? [],
    [message.invoices],
  );

  const allInvoicesSelected =
    invoiceIds.length > 0 && invoiceIds.every((invoiceId) => selectedInvoiceIds.has(invoiceId));

  const toggleAllInvoiceSelection = (checked: boolean) => {
    onToggleAllInvoiceSelection(invoiceIds, checked);
  };

  return (
    <div className="sage-copilot-invoice-canvas sage-copilot-data-canvas" data-mobile={isMobile ? "true" : "false"}>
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
            <ShellIcon icon={IconChevronLeft} size={CANVAS_ACTION_ICON_SIZE} />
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
          <Box
            flex="1"
            display="flex"
            alignItems="center"
            justifyContent="center"
            padding="24px"
            role="status"
            aria-live="polite"
          >
            <LoaderSpinner spinnerLabel="Working on it..." size="small" />
          </Box>
        ) : (
          <>
            <div className="sage-copilot-invoice-canvas__header">
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h2" as="h2" margin={0}>
                  {message.canvasTitle}
                </Typography>
                {!isMobile ? (
                  <Box display="flex" gap="8px">
                    {isFullScreen ? (
                      <>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          aria-label="Minimise canvas"
                          onClick={onMinimise}
                        >
                          <ShellIcon icon={IconArrowsMinimize} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          onClick={onHide}
                          aria-label="Hide canvas"
                        >
                          <ShellIcon icon={IconLayoutSidebarRightCollapse} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                      </>
                    ) : (
                      <>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          aria-label="Expand canvas to full screen"
                          onClick={onExpand}
                        >
                          <ShellIcon icon={IconArrowsMaximize} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          onClick={onHide}
                          aria-label="Hide canvas"
                        >
                          <ShellIcon icon={IconLayoutSidebarRightCollapse} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                      </>
                    )}
                  </Box>
                ) : null}
              </Box>
            </div>
            <div className="sage-copilot-invoice-canvas__body sage-copilot-data-canvas__body">
              {message.profitChartData ? (
                <div className="sage-copilot-data-canvas__content sage-copilot-data-canvas__chart" aria-label={`Chart: ${message.canvasTitle}`}>
                  <div className="sage-copilot-data-canvas__chart-legend">
                    {message.profitChartData.map((series, index) => (
                      <span key={series.id} className="sage-copilot-data-canvas__chart-legend-item">
                        <span
                          className="sage-copilot-data-canvas__chart-legend-swatch"
                          style={{ backgroundColor: index === 0 ? "#304658" : "#00811F" }}
                          aria-hidden
                        />
                        {series.id}
                      </span>
                    ))}
                  </div>
                  <div className="sage-copilot-data-canvas__chart-plot">
                    <ResponsiveLine
                      data={message.profitChartData}
                      colors={["#304658", "#00811F"]}
                      margin={{ top: 24, right: 24, bottom: 48, left: 72 }}
                      xScale={{ type: "point" }}
                      yScale={{ type: "linear", min: "auto", max: "auto", stacked: false, reverse: false }}
                      axisTop={null}
                      axisRight={null}
                      axisBottom={{
                        tickSize: 0,
                        tickPadding: 12,
                        tickRotation: 0,
                        legend: "Week",
                        legendPosition: "middle",
                        legendOffset: 40,
                      }}
                      axisLeft={{
                        tickSize: 0,
                        tickPadding: 12,
                        tickRotation: 0,
                        tickValues: 3,
                        legend: "Profit (£)",
                        legendPosition: "middle",
                        legendOffset: -64,
                        format: (v) => `£${(v / 1000).toFixed(1)}k`,
                      }}
                      pointSize={8}
                      pointColor={{ theme: "background" }}
                      pointBorderWidth={2}
                      pointBorderColor={{ from: "serieColor" }}
                      pointLabelYOffset={-12}
                      useMesh
                      tooltip={({ point }) => (
                        <div className="sage-copilot-data-canvas__chart-tooltip">
                          <div>{point.seriesId}</div>
                          <div>
                            <strong>Week:</strong> {point.data.xFormatted ?? point.data.x}
                          </div>
                          <div>
                            <strong>Profit:</strong> £{Number(point.data.y).toLocaleString()}
                          </div>
                        </div>
                      )}
                      theme={{
                        axis: {
                          ticks: { text: { fontFamily: '"Sage UI", sans-serif', fontSize: 14 } },
                          legend: { text: { fontFamily: '"Sage UI", sans-serif', fontSize: 14, fontWeight: 500 } },
                        },
                        legends: { text: { fontFamily: '"Sage UI", sans-serif', fontSize: 14 } },
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="sage-copilot-data-canvas__content">
                  <div className="sage-copilot-invoice-selection-labels">
                    <span id="select-all-outstanding-invoices-label">Select all invoices</span>
                    {message.invoices?.map((inv) => (
                      <span key={inv.id} id={`select-invoice-${inv.id}-label`}>
                        Select invoice {inv.id}
                      </span>
                    ))}
                  </div>
                  <div className="sage-copilot-data-canvas__table-block">
                    <FlatTable
                      caption={message.canvasTitle}
                      hasStickyHead
                      colorTheme="light"
                      size="medium"
                    >
                      <FlatTableHead>
                        <FlatTableRow>
                          <FlatTableCheckbox
                            as="th"
                            checked={allInvoicesSelected}
                            onChange={(event) => toggleAllInvoiceSelection(event.target.checked)}
                            ariaLabelledBy="select-all-outstanding-invoices-label"
                            id="select-all-outstanding-invoices"
                          />
                          <FlatTableHeader>Invoice No</FlatTableHeader>
                          <FlatTableHeader>Invoice Date</FlatTableHeader>
                          <FlatTableHeader>Customer</FlatTableHeader>
                          <FlatTableHeader>Total</FlatTableHeader>
                          <FlatTableHeader>Outstanding</FlatTableHeader>
                          <FlatTableHeader align="right">Days overdue</FlatTableHeader>
                          <FlatTableHeader>Issued</FlatTableHeader>
                          <FlatTableHeader>Status</FlatTableHeader>
                        </FlatTableRow>
                      </FlatTableHead>
                      <FlatTableBody>
                        {message.invoices!.map((inv) => (
                          <FlatTableRow key={inv.id}>
                            <FlatTableCheckbox
                              as="td"
                              checked={selectedInvoiceIds.has(inv.id)}
                              onChange={(event) =>
                                onToggleInvoiceSelection(inv.id, event.target.checked)
                              }
                              ariaLabelledBy={`select-invoice-${inv.id}-label`}
                              id={`select-invoice-${inv.id}`}
                            />
                            <FlatTableCell>
                              <Link href="#" ariaLabel={`View invoice ${inv.id}`}>
                                {inv.id}
                              </Link>
                            </FlatTableCell>
                            <FlatTableCell>{inv.date}</FlatTableCell>
                            <FlatTableCell>{inv.customer}</FlatTableCell>
                            <FlatTableCell>{inv.total}</FlatTableCell>
                            <FlatTableCell>{inv.outstanding}</FlatTableCell>
                            <FlatTableCell align="right">
                              {inv.daysOverdue != null && inv.daysOverdue > 0 ? inv.daysOverdue : "—"}
                            </FlatTableCell>
                            <FlatTableCell>{inv.issued}</FlatTableCell>
                            <FlatTableCell>{inv.status}</FlatTableCell>
                          </FlatTableRow>
                        ))}
                      </FlatTableBody>
                    </FlatTable>
                  </div>
                  <Box marginTop="16px">
                    <Pager
                      currentPage={pagerPage}
                      totalRecords={message.totalRecords ?? 17}
                      pageSize={15}
                      onPagination={onPagerChange}
                      showPageSizeSelection
                      pageSizeSelectionOptions={[
                        { id: "15", name: 15 },
                        { id: "25", name: 25 },
                        { id: "50", name: 50 },
                      ]}
                      showPageSizeLabelAfter
                      smallScreenBreakpoint="768px"
                    />
                  </Box>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
