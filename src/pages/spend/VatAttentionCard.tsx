import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import ArrivalGlow from "../../components/ui/ArrivalGlow";

type VatAttentionCardProps = {
  actionLabel?: string;
  estimate?: string | null;
  highlightOnArrival?: boolean;
  subtitle?: string;
  title?: string;
  titleId?: string;
  onAction?: () => void;
};

export default function VatAttentionCard({
  actionLabel = "Review",
  estimate = "Estimated time to complete: 5 minutes",
  highlightOnArrival = false,
  subtitle = "There are a few things Sage Copilot has prepared for review.",
  title = "2 outstanding VAT actions before submitting",
  titleId = "vat-review-pod-title",
  onAction,
}: VatAttentionCardProps) {
  return (
    <ArrivalGlow
      as="section"
      active={highlightOnArrival}
      className="vat-review-pod"
      aria-labelledby={titleId}
    >
      <div className="vat-review-pod__heading">
        <Typography
          id={titleId}
          className="vat-review-pod__title"
          variant="h3"
          as="h2"
          m={0}
        >
          {title}
        </Typography>
        <Typography className="vat-review-pod__subtitle" variant="small" as="p" m={0}>
          {subtitle}
        </Typography>
      </div>

      <footer className="vat-review-pod__footer">
        {estimate ? (
          <Typography className="vat-review-pod__estimate" variant="small" as="p" m={0}>
            {estimate}
          </Typography>
        ) : null}

        <div className="vat-review-pod__actions">
          <ButtonNext variantType="secondary" size="medium" onClick={onAction}>
            {actionLabel}
          </ButtonNext>
        </div>
      </footer>
    </ArrivalGlow>
  );
}
