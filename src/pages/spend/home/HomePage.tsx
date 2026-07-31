import Typography from "carbon-react/lib/components/typography";

/** V3-only navigation destination for the future business overview. */
export default function HomePage() {
  return (
    <div className="product-shell-page">
      <Typography variant="h1" as="h1" mb={1}>
        Home
      </Typography>
      <Typography variant="p" as="p" m={0}>
        Keep track of what needs your attention across Rose & Rye Bakery.
      </Typography>
    </div>
  );
}
