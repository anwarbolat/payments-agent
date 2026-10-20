import { useEffect, useRef } from "react";
import { Accordion } from "carbon-react/lib/components/accordion";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowLeft, IconInfoCircle } from "@tabler/icons-react";
import { SPLIT_TRANSACTIONS_HELP_ARTICLE } from "../../data/copilotTransactionHelpPrompts";
import ShellIcon from "../product-shell/ShellIcon";
import "./copilot-sidebar.css";

type CopilotHelpArticleProps = {
  url: string;
  onBackToCopilot: () => void;
  onContactSupport: () => void;
  showBackButton?: boolean;
};

/**
 * PROTOTYPE: Help Centre content is fixture data. Replace this panel with a
 * Help Centre article endpoint before connecting it to a production service.
 */
export function CopilotHelpArticle({
  url,
  onBackToCopilot,
  onContactSupport,
  showBackButton = true,
}: CopilotHelpArticleProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <article className="sage-copilot-help-article" aria-labelledby="copilot-help-article-title">
      {showBackButton ? (
        <header className="sage-copilot-help-article__header">
          <ButtonNext
            variantType="secondary"
            size="small"
            onClick={onBackToCopilot}
          >
            <ShellIcon icon={IconArrowLeft} size={18} />
            Back to Copilot
          </ButtonNext>
        </header>
      ) : null}

      <div className="sage-copilot-help-article__body">
        <div className="sage-copilot-help-article__intro">
          <h2
            ref={titleRef}
            id="copilot-help-article-title"
            tabIndex={-1}
            className="sage-copilot-help-article__title"
          >
            <Typography variant="h2" as="span" margin={0}>
              {SPLIT_TRANSACTIONS_HELP_ARTICLE.title}
            </Typography>
          </h2>
          <Typography variant="small" as="p" margin={0}>
            Last modified on {SPLIT_TRANSACTIONS_HELP_ARTICLE.lastModified}
          </Typography>
        </div>

        <div className="sage-copilot-help-article__accordions">
          <Accordion title="Summary" defaultExpanded size="small">
            <div className="sage-copilot-help-article__accordion-content">
              <Typography variant="p" as="p" margin={0}>
                {SPLIT_TRANSACTIONS_HELP_ARTICLE.summary}
              </Typography>
            </div>
          </Accordion>
          <Accordion title="Description" size="small">
            <div className="sage-copilot-help-article__accordion-content">
              <Typography variant="p" as="p" margin={0}>
                {SPLIT_TRANSACTIONS_HELP_ARTICLE.description}
              </Typography>
            </div>
          </Accordion>
          <Accordion title="Resolution" defaultExpanded size="small">
            <div className="sage-copilot-help-article__accordion-content">
              <ol>
                {SPLIT_TRANSACTIONS_HELP_ARTICLE.resolution.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <Typography variant="p" as="p" margin={{ mt: 2, mb: 0 }}>
                {SPLIT_TRANSACTIONS_HELP_ARTICLE.closingNote}
              </Typography>
            </div>
          </Accordion>
        </div>

        <aside className="sage-copilot-help-article__feedback" aria-label="Article feedback">
          <ShellIcon icon={IconInfoCircle} size={20} />
          <div>
            <Typography variant="strong" as="p" margin={0}>
              Did this article help you?
            </Typography>
            <div className="sage-copilot-help-article__feedback-actions">
              <ButtonNext variantType="secondary" size="small">Yes</ButtonNext>
              <ButtonNext variantType="secondary" size="small">No</ButtonNext>
            </div>
          </div>
        </aside>

        <div className="sage-copilot-help-article__external-link">
          <ButtonNext
            variantType="subtle"
            size="small"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            Open this article in a new tab
          </ButtonNext>
        </div>
        <ButtonNext
          variantType="secondary"
          fullWidth
          onClick={onContactSupport}
        >
          Contact support
        </ButtonNext>
      </div>
    </article>
  );
}
