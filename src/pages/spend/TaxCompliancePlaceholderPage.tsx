import SpendPlaceholderPage from "./SpendPlaceholderPage";

/** Shared placeholder for Taxes child pages that are not yet implemented. */
export default function TaxCompliancePlaceholderPage() {
  return (
    <SpendPlaceholderPage
      backLink={{ label: "Back to Taxes", to: "/tax" }}
      className="product-shell-page--tax-area"
    />
  );
}
