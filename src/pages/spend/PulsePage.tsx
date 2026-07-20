import Typography from "carbon-react/lib/components/typography";

/** Pulse hub — placeholder for a live view of business performance signals. */
export default function PulsePage() {
  return (
    <div className="product-shell-page">
      <Typography variant="h1" as="h1" mb={1}>
        Pulse
      </Typography>
      <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
        Placeholder for a live Pulse view of cash, sales, overdue work, and other signals for Rose
        &amp; Rye Bakery Ltd.
      </Typography>
    </div>
  );
}
