import ButtonNext from "carbon-react/lib/components/button/__next__";
import { AiIconInverse } from "carbon-react/lib/__internal__/ai-icon";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowLeft, IconCircleCheckFilled } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import VatAttentionCard from "./VatAttentionCard";
import VatRecentActivity from "./VatRecentActivity";
import VatReturnBreakdown from "./VatReturnBreakdown";
import VatSubmitSection from "./VatSubmitSection";
import "./vat-page.css";

type VatPageV3Props = {
  /** Removes route-level chrome when the return workspace is shown inside the VAT tabs. */
  embedded?: boolean;
};

/** V3-only current-return workspace, reusable as a route or an embedded tab panel. */
export default function VatPageV3({ embedded = false }: VatPageV3Props) {
  return (
    <div
      className={`${embedded ? "" : "product-shell-page "}vat-page-v3${
        embedded ? " vat-page-v3--embedded" : ""
      }`}
    >
      {!embedded ? (
        <Link to="/spend/vat" className="vat-page-v3__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          Back to overview
        </Link>
      ) : null}

      <header className="vat-page-v3__header">
        <div className="vat-page-v3__heading">
          <div className="vat-page-v3__title-row">
            <Typography
              id="vat-page-title"
              variant="h1"
              as={embedded ? "h2" : "h1"}
              m={0}
            >
              Current VAT Return
            </Typography>
            <Pill pillRole="status" size="M" colorVariant="neutral">
              Actions to review
            </Pill>
          </div>
          <Typography variant="small" as="p" m={0}>
            Q2 · 1 April – 30 June 2026 · due 7 August
          </Typography>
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

      <div className="vat-page-v3__columns">
        <section className="vat-page-v3__primary" aria-labelledby="vat-page-title">
          <section className="vat-summary" aria-labelledby="vat-summary-title">
            <div className="vat-summary__header">
              <Typography id="vat-summary-title" variant="h2" as="h2" m={0}>
                VAT to pay
              </Typography>
              <span className="vat-summary__updated">
                <ShellIcon icon={IconCircleCheckFilled} size={14} />
                Last updated: Just now
                <button type="button">Refresh</button>
              </span>
            </div>
            <Typography className="vat-summary__amount" variant="h1" as="p" m={0}>
              £15,470.00
            </Typography>
            <Typography variant="small" as="p" m={0}>
              This is the estimated VAT you owe based on your latest return.
            </Typography>
          </section>
          <VatAttentionCard />
          <VatReturnBreakdown />
          <VatSubmitSection />
        </section>

        <aside className="vat-page-v3__aside">
          <VatRecentActivity />
        </aside>
      </div>
    </div>
  );
}
