import { ResponsiveLine } from "@nivo/line";
import {
  formatBankBalance,
  type BankAccountDetail,
} from "../../data/bankAccountsData";

type BankAccountSummaryProps = {
  account: BankAccountDetail;
};

function compactCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Account identity and derived reconciliation balances from the wireframe. */
export default function BankAccountSummary({ account }: BankAccountSummaryProps) {
  const pendingTotal = account.transactions
    .filter((transaction) => transaction.status === "unprocessed")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const transactionBalance = account.balance + pendingTotal;
  const chartData = [{
    id: "Closing balance",
    data: account.balanceHistory.map((point) => ({ x: point.date, y: point.balance })),
  }];
  const sevenDayChange = account.balanceHistory.at(-1)!.balance
    - account.balanceHistory[0].balance;

  return (
    <section className="bank-account-summary" aria-label="Account summary">
      <div className="bank-account-summary__chart">
        <div className="bank-account-summary__header">
          <div className="bank-account-summary__chart-heading">
            <div>
              <h2>Bank performance</h2>
              <p>
                Closing balance, last 7 days{" "}
                <span className="bank-account-summary__trend">
                  {sevenDayChange >= 0 ? "+" : ""}{formatBankBalance(sevenDayChange)}
                </span>
              </p>
            </div>
          </div>

          <dl className="bank-account-summary__balances">
            <div>
              <dt>Bank balance</dt>
              <dd>{formatBankBalance(account.balance)}</dd>
            </div>
            <div>
              <dt>Transaction balance</dt>
              <dd>{formatBankBalance(transactionBalance)}</dd>
            </div>
          </dl>
        </div>
        <div
          className="bank-account-summary__chart-plot"
          role="img"
          aria-label={`Closing balance over the last 7 days, ending at ${formatBankBalance(account.balance)}`}
        >
          <ResponsiveLine
            data={chartData}
            colors={["var(--colorsActionMajor500)"]}
            margin={{ top: 12, right: 8, bottom: 28, left: 48 }}
            xScale={{ type: "point" }}
            yScale={{ type: "linear", min: "auto", max: "auto", stacked: false }}
            axisTop={null}
            axisRight={null}
            axisBottom={{
              tickSize: 0,
              tickPadding: 10,
              format: (value) => String(value).slice(0, 6),
            }}
            axisLeft={{
              tickSize: 0,
              tickPadding: 8,
              tickValues: 3,
              format: (value) => compactCurrency(Number(value)),
            }}
            enableGridX={false}
            enableArea
            areaOpacity={0.08}
            curve="monotoneX"
            lineWidth={2}
            pointSize={0}
            useMesh
            tooltip={({ point }) => (
              <div className="bank-account-summary__chart-tooltip">
                <span>{point.data.xFormatted ?? point.data.x}</span>
                <strong>{formatBankBalance(Number(point.data.y))}</strong>
              </div>
            )}
            theme={{
              axis: {
                ticks: {
                  text: {
                    fill: "var(--colorsUtilityYin055)",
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
      </div>
    </section>
  );
}
