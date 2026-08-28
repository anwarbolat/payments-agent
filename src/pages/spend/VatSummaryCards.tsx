import Typography from "carbon-react/lib/components/typography";
import { IconCheck } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { BANK_ACCOUNTS } from "../../data/bankAccountsData";
import { ROSE_AND_RYE_VAT_RETURN } from "../../data/vatReturnData";
import { getLogoKitUrl } from "../../utils/logoKit";
import {
  MOCK_VAT_DUE_DATE_LONG,
  MOCK_VAT_PERIOD_SUMMARY,
} from "../../utils/mockDates";
import VatExpectedPayableCard from "./VatExpectedPayableCard";

const VAT_RESERVE_ACCOUNTS = BANK_ACCOUNTS
  .filter((account) => account.accountType === "Current account")
  .slice(0, 2);

type VatSummaryCardsProps = {
  headingAs: "h2" | "h3";
  idPrefix: string;
  isSubmitted?: boolean;
  variant?: "return" | "scheme";
};

/** Shared three-card VAT summary used across VAT tab prototypes. */
export default function VatSummaryCards({
  headingAs,
  idPrefix,
  isSubmitted = false,
  variant = "return",
}: VatSummaryCardsProps) {
  const periodTitleId = `${idPrefix}-period-title`;
  const payableTitleId = `${idPrefix}-payable-title`;
  const reservedTitleId = `${idPrefix}-reserved-title`;
  const isScheme = variant === "scheme";

  return (
    <div className={isScheme ? "vat-summary-grid" : "vat-summary-grid vat-summary-grid--return"}>
      <section className="vat-summary" aria-labelledby={periodTitleId}>
        <Typography id={periodTitleId} variant="h2" as={headingAs} m={0}>
          {isScheme ? "Scheme" : "Current period"}
        </Typography>
        <Typography className="vat-summary__amount" variant="h1" as="p" m={0}>
          {isScheme ? "Standard VAT accounting" : MOCK_VAT_PERIOD_SUMMARY}
        </Typography>
        {!isScheme ? (
          isSubmitted ? (
            <span className="vat-summary__payment-status" role="status">
              <ShellIcon icon={IconCheck} size={16} />
              Payment scheduled
            </span>
          ) : (
            <Typography className="vat-summary__support" variant="small" as="p" m={0}>
              Deadline: {MOCK_VAT_DUE_DATE_LONG}
            </Typography>
          )
        ) : null}
      </section>

      <VatExpectedPayableCard
        headingId={payableTitleId}
        headingAs={headingAs}
        title={isScheme ? "VAT period" : undefined}
        amount={isScheme ? "Quarterly" : undefined}
        trend={isScheme ? null : undefined}
        supportingText={isScheme ? null : undefined}
      />

      <section className="vat-summary" aria-labelledby={reservedTitleId}>
        <Typography id={reservedTitleId} variant="h2" as={headingAs} m={0}>
          {isScheme ? "Next period" : "Set aside so far"}
        </Typography>
        <Typography className="vat-summary__amount" variant="h1" as="p" m={0}>
          {isScheme ? "1 July - 30 Sep 2026" : ROSE_AND_RYE_VAT_RETURN.netVatDue}
        </Typography>
        {!isScheme ? (
          <div
            className="vat-summary__accounts"
            aria-label={`Reserved across ${VAT_RESERVE_ACCOUNTS
              .map((account) => account.name)
              .join(" and ")}`}
          >
            <span className="vat-summary__account-icons" aria-hidden="true">
              {VAT_RESERVE_ACCOUNTS.map((account) => (
                <span key={account.id} className="vat-summary__account-icon">
                  <img
                    className="vat-summary__account-logo"
                    src={getLogoKitUrl(account.institutionDomain) ?? undefined}
                    alt=""
                  />
                </span>
              ))}
            </span>
            <Typography
              className="vat-summary__support vat-summary__account-count"
              variant="small"
              as="p"
              m={0}
            >
              {VAT_RESERVE_ACCOUNTS.length} accounts
            </Typography>
          </div>
        ) : null}
      </section>
    </div>
  );
}
