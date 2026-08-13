import Typography from "carbon-react/lib/components/typography";
import { IconCheck } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import VatExpectedPayableCard from "./VatExpectedPayableCard";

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
          {isScheme ? "Standard VAT accounting" : "1 Apr - 30 Jun"}
        </Typography>
        {!isScheme ? (
          isSubmitted ? (
            <span className="vat-summary__payment-status" role="status">
              <ShellIcon icon={IconCheck} size={16} />
              Payment scheduled
            </span>
          ) : (
            <Typography className="vat-summary__support" variant="small" as="p" m={0}>
              Deadline: 7 Aug 2026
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
          {isScheme ? "1 July - 30 Sep 2026" : "£15,470.00"}
        </Typography>
        {!isScheme ? (
          <Typography className="vat-summary__support" variant="small" as="p" m={0}>
            From Barclays Bank
          </Typography>
        ) : null}
      </section>
    </div>
  );
}
