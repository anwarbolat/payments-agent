import type { VatPaymentTableItem } from "../components/vat-payments/VatPaymentsTable";

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function escapeCsvValue(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function downloadVatPaymentsCsv(payments: readonly VatPaymentTableItem[]) {
  const rows = payments.map((payment) => [
    payment.period,
    longDateFormatter.format(payment.submittedDate),
    longDateFormatter.format(payment.paidDate),
    payment.amount,
  ]);
  const csv = [
    ["VAT period", "Submitted", "Paid to HMRC", "VAT declared"],
    ...rows,
  ]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\n");
  const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(file);
  const downloadLink = document.createElement("a");

  downloadLink.href = downloadUrl;
  downloadLink.download = "vat-payments.csv";
  downloadLink.click();
  URL.revokeObjectURL(downloadUrl);
}
