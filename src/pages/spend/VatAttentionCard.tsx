import ButtonNext from "carbon-react/lib/components/button/__next__";
import Portrait from "carbon-react/lib/components/portrait";
import Typography from "carbon-react/lib/components/typography";
import ArrivalGlow from "../../components/ui/ArrivalGlow";

type VatAttentionCardStatus = {
  label: string;
  portraitSrc: string;
  portraitAlt: string;
  initials: string;
};

type VatAttentionCardProps = {
  actionLabel?: string;
  estimate?: string | null;
  highlightOnArrival?: boolean;
  subtitle?: string;
  title?: string;
  titleId?: string;
  status?: VatAttentionCardStatus | null;
  onAction?: () => void;
};

export default function VatAttentionCard({
  actionLabel = "Review",
  estimate = "Estimated time to complete: 5 minutes",
  highlightOnArrival = false,
  subtitle = "There are a few things Sage Copilot has prepared for review.",
  title = "2 outstanding VAT actions before submitting",
  titleId = "vat-review-pod-title",
  status = null,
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
        <div className="vat-review-pod__heading-main">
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
        {status ? (
          <div className="vat-review-pod__status">
            <Typography className="vat-review-pod__status-label" variant="small" as="p" m={0}>
              {status.label}
            </Typography>
            <Portrait
              src={status.portraitSrc}
              initials={status.initials}
              alt={status.portraitAlt}
              size="S"
              shape="circle"
              variant="black"
            />
          </div>
        ) : null}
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
