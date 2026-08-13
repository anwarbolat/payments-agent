import { VAT_SUBMISSION_CONFIRMATION } from "../data/vatSubmissionData";

export function downloadVatSubmissionConfirmation() {
  const confirmation = [
    "VAT Return submitted successfully",
    "Payment scheduled",
    "",
    "Submission confirmation",
    `HMRC reference: ${VAT_SUBMISSION_CONFIRMATION.hmrcReference}`,
    `Filed at: ${VAT_SUBMISSION_CONFIRMATION.filedAt}`,
    `Period: ${VAT_SUBMISSION_CONFIRMATION.period}`,
    `Net VAT due: ${VAT_SUBMISSION_CONFIRMATION.netVatDue}`,
    `Payment deadline: ${VAT_SUBMISSION_CONFIRMATION.paymentDeadline}`,
  ].join("\n");
  const file = new Blob([confirmation], { type: "text/plain;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(file);
  const downloadLink = document.createElement("a");

  downloadLink.href = downloadUrl;
  downloadLink.download = "vat-return-submission-confirmation.txt";
  downloadLink.click();
  URL.revokeObjectURL(downloadUrl);
}
