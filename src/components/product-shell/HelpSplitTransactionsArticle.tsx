import { IconArrowLeft } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { SPLIT_TRANSACTIONS_HELP_ARTICLE } from "../../data/copilotTransactionHelpPrompts";
import ShellIcon from "./ShellIcon";

export default function HelpSplitTransactionsArticle({ onBack }: { onBack: () => void }) {
  return (
    <article className="product-shell-help__article-view" aria-labelledby="split-transactions-title">
      <ButtonNext className="product-shell-help__back" variantType="secondary" size="small" onClick={onBack}>
        <ShellIcon icon={IconArrowLeft} size={16} /> Back to Help home
      </ButtonNext>
      <Typography id="split-transactions-title" variant="section-heading" as="h3" mb={0}>
        {SPLIT_TRANSACTIONS_HELP_ARTICLE.title}
      </Typography>
      <Typography variant="small" as="p" mb={0}>{SPLIT_TRANSACTIONS_HELP_ARTICLE.summary}</Typography>
      <Typography variant="section-subheading" as="h4" mb={0}>How to split a transaction</Typography>
      <ol className="product-shell-help__article-steps">
        {SPLIT_TRANSACTIONS_HELP_ARTICLE.resolution.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <Typography variant="small" as="p" mb={0}>{SPLIT_TRANSACTIONS_HELP_ARTICLE.closingNote}</Typography>
    </article>
  );
}
