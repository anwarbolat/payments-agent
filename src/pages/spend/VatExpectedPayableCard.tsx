import Typography from "carbon-react/lib/components/typography";
import { ROSE_AND_RYE_VAT_RETURN } from "../../data/vatReturnData";

type VatExpectedPayableCardProps = {
  amount?: string;
  headingId: string;
  headingAs: "h2" | "h3";
  supportingText?: string | null;
  title?: string;
  trend?: string | null;
};

/** Shared expected-payable summary used across VAT tab prototypes. */
export default function VatExpectedPayableCard({
  amount = ROSE_AND_RYE_VAT_RETURN.netVatDue,
  headingId,
  headingAs,
  supportingText = "Live from connected feeds",
  title = "Expected VAT payable",
  trend = "7% up from last period",
}: VatExpectedPayableCardProps) {
  return (
    <section className="vat-summary" aria-labelledby={headingId}>
      <Typography id={headingId} variant="h2" as={headingAs} m={0}>
        {title}
      </Typography>
      <div className="vat-summary__value-row">
        <Typography className="vat-summary__amount" variant="h1" as="p" m={0}>
          {amount}
        </Typography>
      </div>
      {trend || supportingText ? (
        <Typography
          className={trend ? "vat-summary__support vat-summary__trend" : "vat-summary__support"}
          variant="small"
          as="p"
          m={0}
        >
          {trend ? (
            <>
              <span className="vat-summary__trend-arrow" aria-hidden="true">▲</span>
              {trend}
            </>
          ) : supportingText}
        </Typography>
      ) : null}
    </section>
  );
}
