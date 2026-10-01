import { ResponsiveLine } from "@nivo/line";
import {
  formatProfitAxisValue,
  formatProfitExact,
  MOCK_PROFIT_CHART_SERIES,
  PROFIT_TREND_SOURCES,
} from "../../data/profitTrendMockData";
import { CopilotMessageSources } from "./CopilotMessageSources";

const CHART_COLOR = "var(--colorsActionMajor500)";

type ProfitTrendChartProps = {
  title: string;
};

/**
 * Compact Nivo line chart for the inline Copilot profit-trend answer.
 * Reuses the same token colours and tooltip styling as CopilotDataCanvas.
 */
export function ProfitTrendChart({ title }: ProfitTrendChartProps) {
  return (
    <div className="sage-copilot-profit-trend__chart-block">
      <div className="sage-copilot-profit-trend__chart" aria-label={`Chart: ${title}`}>
        <div className="sage-copilot-profit-trend__chart-title">{title}</div>
        <div className="sage-copilot-profit-trend__chart-plot">
          <ResponsiveLine
            data={[...MOCK_PROFIT_CHART_SERIES]}
            colors={[CHART_COLOR]}
            margin={{ top: 16, right: 16, bottom: 36, left: 48 }}
            xScale={{ type: "point" }}
            yScale={{ type: "linear", min: 4000, max: 9000, stacked: false, reverse: false }}
            axisTop={null}
            axisRight={null}
            axisBottom={{
              tickSize: 0,
              tickPadding: 10,
              tickRotation: 0,
            }}
            axisLeft={{
              tickSize: 0,
              tickPadding: 8,
              tickValues: 4,
              format: (value) => formatProfitAxisValue(Number(value)),
            }}
            enableGridX={false}
            enableGridY
            gridYValues={4}
            pointSize={8}
            pointColor={{ theme: "background" }}
            pointBorderWidth={2}
            pointBorderColor={{ from: "serieColor" }}
            enablePointLabel={false}
            useMesh
            curve="monotoneX"
            lineWidth={2}
            tooltip={({ point }) => (
              <div className="sage-copilot-profit-trend__chart-tooltip">
                <div className="sage-copilot-profit-trend__chart-tooltip-month">
                  {String(point.data.xFormatted ?? point.data.x)}
                </div>
                <div className="sage-copilot-profit-trend__chart-tooltip-value">
                  {formatProfitExact(Number(point.data.y))}
                </div>
              </div>
            )}
            theme={{
              background: "transparent",
              axis: {
                ticks: {
                  text: {
                    fill: "var(--product-shell-ink-subtle, var(--colorsYin075))",
                    fontFamily: "var(--fontFamily, \"Sage UI\", sans-serif)",
                    fontSize: 12,
                  },
                },
              },
              grid: {
                line: {
                  stroke: "var(--colorsUtilityMajor075)",
                  strokeWidth: 1,
                },
              },
            }}
          />
        </div>
      </div>
      <div className="sage-copilot-profit-trend__chart-sources">
        <CopilotMessageSources
          sources={[...PROFIT_TREND_SOURCES]}
          interactive={false}
          showIcons={false}
        />
      </div>
    </div>
  );
}
