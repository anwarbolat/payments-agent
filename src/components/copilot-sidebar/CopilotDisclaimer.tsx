import Typography from "carbon-react/lib/components/typography";
import Link from "carbon-react/lib/components/link";

type CopilotDisclaimerProps = {
  tone?: "default" | "muted";
};

export function CopilotDisclaimer({ tone = "default" }: CopilotDisclaimerProps) {
  return (
    <div
      className={`sage-copilot-disclaimer${
        tone === "muted" ? " sage-copilot-disclaimer--muted" : ""
      }`}
    >
      <Typography
        variant="small"
        as="p"
        mb={0}
        {...(tone === "default" ? { color: "var(--colorsUtilityYin100)" } : {})}
      >
        Check AI content for inaccuracies. This content is for information purposes and is not professional advice.{" "}
        <span className="privacy-link-wrapper">
          <Link
            href="https://www.sage.com/corporate/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            ariaLabel="Privacy notice"
          >
            Privacy notice
          </Link>
        </span>
      </Typography>
    </div>
  );
}
