import Typography from "carbon-react/lib/components/typography";
import Link from "carbon-react/lib/components/link";

export function CopilotDisclaimer() {
  return (
    <div className="sage-copilot-disclaimer">
      <Typography variant="small" as="p" mb={0} color="var(--colorsUtilityYin065)">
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
