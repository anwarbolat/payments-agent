import { useEffect, useState } from "react";
import { IconArrowLeft } from "@tabler/icons-react";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import { Link } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { isViewingAsAccountant } from "../../data/productShellNav";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import VatRecentActivity from "./VatRecentActivity";
import VatReturnBreakdown from "./VatReturnBreakdown";
import VatReturnHeader from "./VatReturnHeader";
import VatSubmissionSuccess from "./VatSubmissionSuccess";
import VatSubmitSection from "./VatSubmitSection";
import VatSummaryCards from "./VatSummaryCards";
import "./vat-page.css";

type VatPageV3Props = {
  /** Removes route-level chrome when the return workspace is shown inside the VAT tabs. */
  embedded?: boolean;
};

type SubmissionState = "ready" | "submitting" | "submitted";

const PROTOTYPE_SUBMISSION_DELAY_MS = 3200;

/** V3-only current-return workspace, reusable as a route or an embedded tab panel. */
export default function VatPageV3({ embedded = false }: VatPageV3Props) {
  const [submissionState, setSubmissionState] = useState<SubmissionState>("ready");
  const isSubmitted = submissionState === "submitted";
  const { mode, audience } = useNavigationPreferences();
  const sendForClientApproval = isViewingAsAccountant({ mode, audience });

  useEffect(() => {
    if (submissionState !== "submitting") {
      return undefined;
    }

    // PROTOTYPE: simulate the HMRC request before restoring the page with confirmation.
    const timeoutId = window.setTimeout(() => {
      setSubmissionState("submitted");
    }, PROTOTYPE_SUBMISSION_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [submissionState]);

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

      {submissionState === "submitting" ? (
        <section
          className="vat-page-v3__loading-state"
          aria-label={
            sendForClientApproval ? "Sending for client approval" : "Submitting VAT return"
          }
          aria-live="polite"
          aria-busy="true"
        >
          <div className="vat-page-v3__loading-content">
            <LoaderSpinner
              spinnerLabel={
                sendForClientApproval ? "Sending for client approval…" : "Submitting to HMRC…"
              }
              size="medium"
            />
            <p>
              {sendForClientApproval
                ? "We're sending this return to your client for review. They'll be notified by email."
                : "We're securely sending your VAT return. This usually takes a few moments."}
            </p>
          </div>
        </section>
      ) : (
        <div className="vat-page-v3__columns">
          <section
            className="vat-page-v3__primary"
            aria-label={embedded ? "Current VAT return" : undefined}
            aria-labelledby={embedded ? undefined : "vat-page-title"}
          >
            {isSubmitted ? (
              <VatSubmissionSuccess sentForClientApproval={sendForClientApproval} />
            ) : null}
            <VatSummaryCards
              idPrefix="vat-summary"
              headingAs={embedded ? "h3" : "h2"}
              isSubmitted={isSubmitted}
            />
            <VatReturnBreakdown />
            {!isSubmitted ? (
              <VatSubmitSection onSubmit={() => setSubmissionState("submitting")} />
            ) : null}
          </section>

          <aside className="vat-page-v3__aside">
            <VatRecentActivity />
          </aside>
        </div>
      )}
    </div>
  );
}
