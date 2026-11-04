import { IconArrowLeft, IconChevronDown, IconChevronRight, IconThumbDown, IconThumbUp } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Tile } from "carbon-react/lib/components/tile";
import Typography from "carbon-react/lib/components/typography";
import { ACCOUNT_DETAILS_HELP } from "../../data/helpSupportData";
import ShellIcon from "./ShellIcon";

export default function HelpAccountDetailsResults({
  onBack,
  onOpenArticle,
}: {
  onBack: () => void;
  onOpenArticle: () => void;
}) {
  return (
    <div className="product-shell-help__details">
      <ButtonNext className="product-shell-help__back" variantType="secondary" size="small" onClick={onBack}>
        <ShellIcon icon={IconArrowLeft} size={16} /> Back to Help home
      </ButtonNext>
      <div className="product-shell-help__answer-tile">
        <Tile statusKeyline="ai" p={0} height="100%" roundness="moderate">
          <section className="product-shell-help__answer" aria-labelledby="help-overview">
          <div className="product-shell-help__answer-content">
            <Typography id="help-overview" variant="section-subheading" as="h3" mb={0}>Overview</Typography>
            <Typography variant="small" as="p" mb={0}>{ACCOUNT_DETAILS_HELP.overview}</Typography>
            {ACCOUNT_DETAILS_HELP.sections.map((section) => (
              <section className="product-shell-help__answer-section" key={section.title}>
                <Typography variant="small" as="p" mb={0}>{section.title}</Typography>
                {"steps" in section ? (
                  <ol>{section.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                ) : (
                  <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
                )}
              </section>
            ))}
          </div>
          <div className="product-shell-help__answer-actions">
            <ButtonNext className="product-shell-help__sources" variantType="secondary" size="small">
              <ShellIcon icon={IconChevronDown} size={16} /> View sources
            </ButtonNext>
          </div>
        </section>
        </Tile>
      </div>
      <div className="product-shell-help__feedback">
        <Typography variant="small" as="span" mb={0}>Was this useful?</Typography>
        <ButtonNext variantType="secondary" size="small"><ShellIcon icon={IconThumbUp} size={16} /> Yes</ButtonNext>
        <ButtonNext variantType="secondary" size="small"><ShellIcon icon={IconThumbDown} size={16} /> No</ButtonNext>
      </div>
      <section className="product-shell-help__results" aria-labelledby="help-results">
        <div className="product-shell-help__results-heading"><Typography id="help-results" variant="section-subheading" as="h3" mb={0}>Search results</Typography><Typography variant="small" as="span" mb={0}>25 Results</Typography></div>
        {ACCOUNT_DETAILS_HELP.articles.map(([title, description]) => (
          <button type="button" className="product-shell-help__article" key={title} onClick={title === "Manage account overview" ? onOpenArticle : undefined}>
            <span><strong>{title}</strong><small>{description}</small></span><ShellIcon icon={IconChevronRight} size={22} />
          </button>
        ))}
      </section>
    </div>
  );
}
