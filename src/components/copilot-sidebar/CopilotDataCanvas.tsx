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
import { useMemo } from "react";
import type { CopilotMessage } from "./types";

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
}: CopilotDataCanvasProps) {
  const invoiceIds = useMemo(
    () => message.invoices?.map((invoice) => invoice.id) ?? [],
    [message.invoices]
  );

  const allInvoicesSelected =
    invoiceIds.length > 0 &&
    invoiceIds.every((invoiceId) => selectedInvoiceIds.has(invoiceId));

  const toggleAllInvoiceSelection = (checked: boolean) => {
    onToggleAllInvoiceSelection(invoiceIds, checked);
  };

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        backgroundColor: isFullScreen ? "transparent" : "#F4F5F6",
        padding: isMobile
          ? "0"
          : isFullScreen
          ? 0
          : chatPosition === "left"
          ? "16px 16px 16px 0"
          : "24px 0 24px 24px",
        overflow: "hidden",
        position: isMobile ? "absolute" : "relative",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: isMobile ? 10 : 1,
      }}
    >
      {isMobile && (
        <div
          style={{
            padding: "16px 24px",
            backgroundColor: "#FFFFFF",
            borderBottom: "1px solid var(--colorsUtilityMajor100)",
            width: "100%",
          }}
        >
          <ButtonNext
            variant="default"
            variantType="subtle"
            size="small"
            iconType="chevron_left"
            onClick={onBackToChat}
            aria-label="Back to chat"
          >
            Back to chat
          </ButtonNext>
        </div>
      )}
      <div
        className="sage-copilot-canvas"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          backgroundColor: "#FFFFFF",
          borderRadius: isMobile ? "0" : isFullScreen ? 0 : "12px",
          border: isMobile ? "none" : isFullScreen ? "none" : "1px solid #A3ADB5",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        {isCanvasLoading ? (
          <Box flex="1" display="flex" alignItems="center" justifyContent="center" padding="24px" role="status" aria-live="polite">
            <LoaderSpinner spinnerLabel="Working on it..." size="small" />
          </Box>
        ) : (
          <>
            <div style={{ padding: "24px", borderBottom: "1px solid #A3ADB5" }}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h2" as="h2" margin={0}>
                  {message.canvasTitle}
                </Typography>
                {!isMobile && (
                  <Box display="flex" gap="8px">
                    {isFullScreen ? (
                      <>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          iconType="minimise"
                          aria-label="Minimise canvas"
                          onClick={onMinimise}
                        >
                          Minimise
                        </ButtonNext>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          iconType="box_arrow_right"
                          onClick={onHide}
                          aria-label="Hide canvas"
                        >
                          Hide
                        </ButtonNext>
                      </>
                    ) : (
                      <>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          iconType="expand"
                          aria-label="Expand canvas to full screen"
                          onClick={onExpand}
                        >
                          Expand
                        </ButtonNext>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          iconType="box_arrow_right"
                          onClick={onHide}
                          aria-label="Hide canvas"
                        >
                          Hide
                        </ButtonNext>
                      </>
                    )}
                  </Box>
                )}
              </Box>
            </div>
            <Box padding="24px" overflow="auto" flex={1} minHeight={0} display="flex" flexDirection="column">
              {message.profitChartData ? (
                <div
                  style={{ flex: 1, minHeight: 300, minWidth: "300px", display: "flex", flexDirection: "column", gap: "16px" }}
                  aria-label={`Chart: ${message.canvasTitle}`}
                >
                  <div style={{ display: "flex", justifyContent: "flex-end", flexShrink: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "16px", fontFamily: '"Sage UI", sans-serif', fontSize: 14 }}>
                      {message.profitChartData.map((series, index) => (
                        <span key={series.id} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <span
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: "50%",
                              backgroundColor: index === 0 ? "#304658" : "#00811F",
                            }}
                            aria-hidden
                          />
                          {series.id}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={{ flex: 1, minHeight: 0 }}>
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
                        <div
                          style={{
                            background: "#fff",
                            padding: "10px 14px",
                            border: "1px solid #E8E8E8",
                            borderRadius: "4px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                            fontFamily: '"Sage UI", sans-serif',
                            fontSize: 14,
                          }}
                        >
                          <div style={{ marginBottom: "4px" }}>{point.seriesId}</div>
                          <div><strong>Week:</strong> {point.data.xFormatted ?? point.data.x}</div>
                          <div><strong>Profit:</strong> £{Number(point.data.y).toLocaleString()}</div>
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
                <>
                  <div className="sage-copilot-invoice-selection-labels">
                    <span id="select-all-outstanding-invoices-label">Select all invoices</span>
                    {message.invoices?.map((inv) => (
                      <span key={inv.id} id={`select-invoice-${inv.id}-label`}>
                        Select invoice {inv.id}
                      </span>
                    ))}
                  </div>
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
                          onChange={(event) =>
                            toggleAllInvoiceSelection(event.target.checked)
                          }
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
                            <Link href="#" ariaLabel={`View invoice ${inv.id}`}>{inv.id}</Link>
                          </FlatTableCell>
                          <FlatTableCell>{inv.date}</FlatTableCell>
                          <FlatTableCell>{inv.customer}</FlatTableCell>
                          <FlatTableCell>{inv.total}</FlatTableCell>
                          <FlatTableCell>{inv.outstanding}</FlatTableCell>
                          <FlatTableCell align="right">
                            {inv.daysOverdue != null && inv.daysOverdue > 0
                              ? inv.daysOverdue
                              : "—"}
                          </FlatTableCell>
                          <FlatTableCell>{inv.issued}</FlatTableCell>
                          <FlatTableCell>{inv.status}</FlatTableCell>
                        </FlatTableRow>
                      ))}
                    </FlatTableBody>
                  </FlatTable>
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
                </>
              )}
            </Box>
          </>
        )}
      </div>
    </div>
  );
}
