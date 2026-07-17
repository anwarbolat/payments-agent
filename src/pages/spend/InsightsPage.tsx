import Typography from "carbon-react/lib/components/typography";

/** Insights hub — placeholder for performance summaries and Copilot recommendations. */
export default function InsightsPage() {
  return (
    <div className="product-shell-page">
      <Typography variant="h1" as="h1" mb={1}>
        Insights
      </Typography>
      <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
        Placeholder for cash flow trends, expense alerts, and Sage Copilot recommendations tailored
        to Rose &amp; Rye Bakery Ltd.
      </Typography>
    </div>
  );
}
