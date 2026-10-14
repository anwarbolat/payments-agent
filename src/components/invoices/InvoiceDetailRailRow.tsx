import type { ReactNode } from "react";

/** One label/value pair in the invoice details rail. */
export default function InvoiceDetailRailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="invoice-detail-rail__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
