import { IconDownload } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_SUBMISSION_CONFIRMATION } from "../../data/vatSubmissionData";
import { downloadVatSubmissionConfirmation } from "../../utils/downloadVatSubmissionConfirmation";

const CONFIRMATION_ROWS = [
  ["HMRC reference", VAT_SUBMISSION_CONFIRMATION.hmrcReference],
  ["Filed at", VAT_SUBMISSION_CONFIRMATION.filedAt],
  ["Period", VAT_SUBMISSION_CONFIRMATION.period],
  ["Net VAT due", VAT_SUBMISSION_CONFIRMATION.netVatDue],
  ["Payment deadline", VAT_SUBMISSION_CONFIRMATION.paymentDeadline],
] as const;

type VatSubmissionSuccessProps = {
  /** Accountant preview — return sent to the client, not filed with HMRC yet. */
  sentForClientApproval?: boolean;
};

/** Confirmation card shown above the VAT summary after submission or client send. */
export default function VatSubmissionSuccess({
  sentForClientApproval = false,
}: VatSubmissionSuccessProps) {
  return (
    <section
      className="vat-submission-success"
      aria-labelledby="vat-submission-success-title"
    >
      <div className="vat-submission-success__summary">
        <div className="vat-submission-success__status" role="status" aria-live="polite">
          <div className="vat-submission-success__message">
            <div className="vat-submission-success__title-row">
              <h2 id="vat-submission-success-title">
                {sentForClientApproval
                  ? "Sent for client approval"
                  : "VAT Return submitted successfully"}
              </h2>
            </div>
            <p>
              {sentForClientApproval
                ? "The client can review this return in their portal. Once they approve it, you can file with HMRC."
                : "Your VAT return has been successfully submitted online to HMRC."}
            </p>
          </div>
        </div>

        {!sentForClientApproval ? (
          <ButtonNext
            className="vat-submission-success__download"
            variant="default"
            variantType="subtle"
            size="small"
            type="button"
            onClick={downloadVatSubmissionConfirmation}
          >
            <span className="vat-submit__button-label">
              <ShellIcon icon={IconDownload} size={16} />
              Download confirmation
            </span>
          </ButtonNext>
        ) : null}
      </div>

      <section
        className="vat-submission-success__confirmation"
        aria-labelledby="vat-submission-confirmation-title"
      >
        <h3 id="vat-submission-confirmation-title">
          {sentForClientApproval ? "Approval request details" : "Submission confirmation"}
        </h3>
        <dl>
          {(sentForClientApproval
            ? CONFIRMATION_ROWS.filter(([label]) => label !== "HMRC reference" && label !== "Filed at")
            : CONFIRMATION_ROWS
          ).map(([label, value]) => (
            <div key={label} className="vat-submission-success__confirmation-row">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </section>
  );
}
