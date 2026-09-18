import { ResponsiveBar } from "@nivo/bar";
import baseTokens from "@sage/design-tokens/js/base/es6";
import Typography from "carbon-react/lib/components/typography";
import {
  BUSINESS_FEED_BRIEFING_TOTAL_CASH,
  getBusinessFeedBriefingCashAccounts,
  type BusinessFeedBriefingCashAccount,
} from "../../data/businessFeedBriefingCashData";
import {
  businessSnapshotChartTheme,
  formatCompactCurrency,
  formatCurrency,
} from "../business-snapshot/businessSnapshotChartShared";

type ChartDatum = BusinessFeedBriefingCashAccount & {
  balanceAbs: number;
};

const chartMargin = {
  top: Number.parseFloat(baseTokens.spacing100),
  right: Number.parseFloat(baseTokens.spacing150),
  bottom: Number.parseFloat(baseTokens.spacing400),
  left:
    Number.parseFloat(baseTokens.spacing700) + Number.parseFloat(baseTokens.spacing100),
};

function barColor(datum: ChartDatum) {
  if (datum.balance < 0) {
    return "var(--product-shell-ink-subtle, var(--colorsYin075))";
  }
  if (datum.label === "Barclays") {
    return "var(--colorsActionMajor500)";
  }
  if (datum.label === "Starling") {
    return "var(--colorsActionMinor500)";
  }
  return "var(--colorsUtilityMajor300)";
}

function buildAriaSummary(accounts: BusinessFeedBriefingCashAccount[]) {
  const accountParts = accounts.map(
    (account) =>
      `${account.label} ${formatCurrency(account.balance)}${
        account.pendingReviewCount > 0
          ? `, ${account.pendingReviewCount} to review`
          : ""
      }`,
  );
  return `Cash across accounts. Total ${BUSINESS_FEED_BRIEFING_TOTAL_CASH}. ${accountParts.join(". ")}.`;
}

/**
 * Glimpse of combined cash split by connected account — lives inside the daily briefing pod.
 */
export default function BusinessFeedBriefingCashChart() {
  const accounts = getBusinessFeedBriefingCashAccounts();
  const data: ChartDatum[] = accounts.map((account) => ({
    ...account,
    balanceAbs: Math.abs(account.balance),
  }));

  const maxBalance = Math.max(...data.map((row) => row.balanceAbs), 0);

  return (
    <figure className="business-feed-briefing-cash-chart">
      <figcaption className="business-feed-briefing-cash-chart__header">
        <Typography
          className="business-feed-briefing-cash-chart__label"
          variant="small"
          as="span"
          mb={0}
          color="blackOpacity65"
        >
          Cash across accounts
        </Typography>
        <Typography
          className="business-feed-briefing-cash-chart__total"
          variant="strong"
          as="span"
          mb={0}
        >
          {BUSINESS_FEED_BRIEFING_TOTAL_CASH}
        </Typography>
      </figcaption>

      <div
        className="business-feed-briefing-cash-chart__plot"
        role="img"
        aria-label={buildAriaSummary(accounts)}
      >
        <ResponsiveBar<ChartDatum>
          data={data}
          keys={["balanceAbs"]}
          indexBy="label"
          layout="horizontal"
          margin={chartMargin}
          padding={0.35}
          valueScale={{ type: "linear", min: 0, max: maxBalance * 1.08 }}
          colors={(datum) => barColor(datum.data)}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 0,
            tickPadding: Number.parseFloat(baseTokens.spacing100),
            tickValues: 4,
            format: (value) => formatCompactCurrency(Number(value)),
          }}
          axisLeft={{
            tickSize: 0,
            tickPadding: Number.parseFloat(baseTokens.spacing125),
          }}
          enableGridY={false}
          enableLabel={false}
          animate={false}
          tooltip={({ indexValue, data: row }) => (
            <div className="business-feed-briefing-cash-chart__tooltip">
              <span>{String(indexValue)}</span>
              <strong>{formatCurrency(row.balance)}</strong>
              {row.pendingReviewCount > 0 ? (
                <span>{row.pendingReviewCount} to review</span>
              ) : null}
            </div>
          )}
          theme={businessSnapshotChartTheme}
        />
      </div>
    </figure>
  );
}
