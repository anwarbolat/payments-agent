import ButtonNext from "carbon-react/lib/components/button/__next__";
import { AiIconInverse } from "carbon-react/lib/__internal__/ai-icon";
import Typography from "carbon-react/lib/components/typography";
import { MOCK_VAT_HEADER_SUBTITLE } from "../../utils/mockDates";

type VatReturnHeaderProps = {
  headingId: string;
  headingAs: "h1" | "h2";
  showCopilotAction?: boolean;
  subtitle?: string | null;
  title?: string;
};

/** Shared current-return header used by the Current Return and Scheme prototypes. */
export default function VatReturnHeader({
  headingId,
  headingAs,
  showCopilotAction = true,
  subtitle = MOCK_VAT_HEADER_SUBTITLE,
  title = "Current VAT Return",
}: VatReturnHeaderProps) {
  return (
    <header className="vat-page-v3__header">
      <div className="vat-page-v3__heading">
        <div className="vat-page-v3__title-row">
          <Typography id={headingId} variant="h1" as={headingAs} m={0}>
            {title}
          </Typography>
        </div>
        {subtitle ? (
          <Typography variant="small" as="p" m={0}>
            {subtitle}
          </Typography>
        ) : null}
      </div>
      {showCopilotAction ? (
        <ButtonNext variant="gradient" variantType="secondary" size="small">
          <span className="vat-page-v3__action-label">
            <span aria-hidden="true">
              <AiIconInverse />
            </span>
            Ask Copilot
          </span>
        </ButtonNext>
      ) : null}
    </header>
  );
}
