import { useEffect, useRef } from "react";
import { Accordion } from "carbon-react/lib/components/accordion";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowLeft, IconInfoCircle } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import { SPLIT_TRANSACTIONS_HELP_ARTICLE } from "../../data/copilotTransactionHelpPrompts";
import {
  MANAGE_ACCOUNT_OVERVIEW_HELP_ARTICLE_URL,
  REVIEW_DRAFT_TRANSACTIONS_HELP_ARTICLE_URL,
} from "../../data/helpSupportData";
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
  const navigate = useNavigate();
  const isReviewDraftTransactionsArticle = url === REVIEW_DRAFT_TRANSACTIONS_HELP_ARTICLE_URL;
  const isManageAccountArticle = url === MANAGE_ACCOUNT_OVERVIEW_HELP_ARTICLE_URL;
  const article = isReviewDraftTransactionsArticle
    ? {
        title: "Review draft transactions",
        lastModified: "19 November 2026",
        summary: "Review draft transactions in Sage Sole Trader when Copilot can't assign a category with confidence.",
        description: "",
        resolution: [
          "Open Draft transactions.",
          "Review each transaction.",
          "Choose the correct category.",
          "Save the transaction to move it to Completed.",
          "Repeat until no draft transactions remain.",
        ],
        closingNote: "",
      }
    : isManageAccountArticle
      ? {
          title: "Manage account overview",
          lastModified: "19 November 2026",
          summary:
            "About the Manage account area in Sage Accounting, Payroll, HR, and Client Management. It gives subscription owners and authorised users a single place to manage account-related tasks.",
          description: "",
          resolution: [],
          closingNote: "",
        }
    : SPLIT_TRANSACTIONS_HELP_ARTICLE;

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
              {article.title}
            </Typography>
          </h2>
          <Typography variant="small" as="p" margin={0}>
            Last modified on {article.lastModified}
          </Typography>
        </div>

        <div className="sage-copilot-help-article__accordions">
          <Accordion title="Summary" defaultExpanded size="small">
            <div className="sage-copilot-help-article__accordion-content">
              <Typography variant="p" as="p" margin={0}>
                {article.summary}
              </Typography>
            </div>
          </Accordion>
          {!isReviewDraftTransactionsArticle ? (
            <Accordion title="Description" defaultExpanded={isManageAccountArticle} size="small">
              <div className="sage-copilot-help-article__accordion-content">
                {isManageAccountArticle ? (
                  <>
                    <Typography variant="p" as="p" margin={0}>
                      <Link
                        href="/settings/preferences"
                        onClick={(event) => {
                          event.preventDefault();
                          navigate("/settings/preferences");
                        }}
                      >
                        Manage account
                      </Link>{" "}
                      gives you a central place to manage your Sage profile, account settings, security, businesses, and subscriptions. It replaces the <strong>My profile</strong> button.
                    </Typography>
                    <Typography variant="p" as="p" margin={{ mt: 2, mb: 0 }}>
                      Its design supports the shift of <Link href="/" onClick={(event) => { event.preventDefault(); navigate("/"); }}>Sage Home</Link> towards business insights and task prioritisation, while still giving you a consistent way to manage your account.
                    </Typography>
                    <Typography variant="p" as="p" margin={{ mt: 2, mb: 0 }}>
                      It keeps business management outside of Sage Home, which now focuses on your business health and activity.
                    </Typography>
                    <Typography variant="p" as="p" margin={{ mt: 2, mb: 0 }}>
                      You use <Link href="/settings/preferences" onClick={(event) => { event.preventDefault(); navigate("/settings/preferences"); }}>Manage account</Link> when you want to review your details, update preferences, manage user access, or work with your subscriptions. You also use it when you manage multiple businesses and need a clear view of each one.
                    </Typography>
                  </>
                ) : (
                  <Typography variant="p" as="p" margin={0}>
                    {article.description}
                  </Typography>
                )}
              </div>
            </Accordion>
          ) : null}
          {article.resolution.length ? <Accordion title="Resolution" defaultExpanded size="small">
            <div className="sage-copilot-help-article__accordion-content">
              <ol>
                {article.resolution.map((step) => (
                  <li key={step}>
                    {isReviewDraftTransactionsArticle && step === "Open Draft transactions." ? (
                      <Link
                        href="/bank/transactions"
                        onClick={(event) => {
                          event.preventDefault();
                          navigate("/bank/transactions");
                        }}
                      >
                        Open <strong>Draft</strong> transactions
                      </Link>
                    ) : isReviewDraftTransactionsArticle && step === "Save the transaction to move it to Completed." ? (
                      <>Save the transaction to move it to <strong>Completed</strong>.</>
                    ) : (
                      step
                    )}
                  </li>
                ))}
              </ol>
              {article.closingNote ? (
                <Typography variant="p" as="p" margin={{ mt: 2, mb: 0 }}>
                  {article.closingNote}
                </Typography>
              ) : null}
            </div>
          </Accordion> : null}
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
