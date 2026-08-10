import { IconArrowLeft } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import VatAttentionCard from "./VatAttentionCard";
import VatRecentActivity from "./VatRecentActivity";
import VatReturnBreakdown from "./VatReturnBreakdown";
import VatReturnHeader from "./VatReturnHeader";
import VatSubmitSection from "./VatSubmitSection";
import VatSummaryCards from "./VatSummaryCards";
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
        <Link to="/vat" className="vat-page-v3__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          Back to overview
        </Link>
      ) : null}

      {!embedded ? <VatReturnHeader headingId="vat-page-title" headingAs="h1" /> : null}

      <div className="vat-page-v3__columns">
        <section
          className="vat-page-v3__primary"
          aria-label={embedded ? "Current VAT return" : undefined}
          aria-labelledby={embedded ? undefined : "vat-page-title"}
        >
          <VatSummaryCards
            idPrefix="vat-summary"
            headingAs={embedded ? "h3" : "h2"}
          />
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
