import ButtonNext from "carbon-react/lib/components/button/__next__";
import { AiIconInverse } from "carbon-react/lib/__internal__/ai-icon";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";

type VatReturnHeaderProps = {
  headingId: string;
  headingAs: "h1" | "h2";
  statusLabel?: string | null;
  subtitle?: string | null;
  title?: string;
};

/** Shared current-return header used by the Current Return and Scheme prototypes. */
export default function VatReturnHeader({
  headingId,
  headingAs,
  statusLabel = "Actions to review",
  subtitle = "Q2 · 1 April – 30 June 2026 · due 7 August",
  title = "Current VAT Return",
}: VatReturnHeaderProps) {
  return (
    <header className="vat-page-v3__header">
      <div className="vat-page-v3__heading">
        <div className="vat-page-v3__title-row">
          <Typography id={headingId} variant="h1" as={headingAs} m={0}>
            {title}
          </Typography>
          {statusLabel ? (
            <Pill pillRole="status" size="M" colorVariant="neutral">
              {statusLabel}
            </Pill>
          ) : null}
        </div>
        {subtitle ? (
          <Typography variant="small" as="p" m={0}>
            {subtitle}
          </Typography>
        ) : null}
      </div>
      <ButtonNext variant="gradient" variantType="secondary" size="small">
        <span className="vat-page-v3__action-label">
          <span aria-hidden="true">
            <AiIconInverse />
          </span>
          Ask Copilot
        </span>
      </ButtonNext>
    </header>
  );
}
