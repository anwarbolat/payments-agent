import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconSparkles } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_REVIEW_ITEMS } from "./vatReturnPageData";

export default function VatAttentionCard() {
  const [reviewedIds, setReviewedIds] = useState<ReadonlySet<string>>(() => new Set());

  const markReviewed = (itemId: string) => {
    setReviewedIds((current) => new Set(current).add(itemId));
  };

  return (
    <section className="vat-attention" aria-labelledby="vat-attention-title">
      <div className="vat-attention__accent" aria-hidden />
      <div className="vat-attention__content">
        <header className="vat-attention__header">
          <div>
            <Typography id="vat-attention-title" variant="h2" as="h2" m={0}>
              Needs your attention
            </Typography>
            <Typography variant="small" as="p" m={0}>
              There are a few things Copilot has prepared for review.
            </Typography>
          </div>
          <span className="vat-attention__powered-by">
            <ShellIcon icon={IconSparkles} size={20} />
            Powered by Sage Copilot
          </span>
        </header>

        <div className="vat-attention__items">
          {VAT_REVIEW_ITEMS.map((item) => {
            const reviewed = reviewedIds.has(item.id);
            return (
              <article key={item.id} className="vat-attention__item">
                <div className="vat-attention__item-copy">
                  <Typography variant="strong" as="h3" m={0}>
                    {item.title}
                  </Typography>
                  <Typography variant="small" as="p" m={0}>
                    {item.description}
                  </Typography>
                </div>
                <ButtonNext
                  variantType="primary"
                  size="small"
                  disabled={reviewed}
                  onClick={() => markReviewed(item.id)}
                >
                  {reviewed ? "Reviewed" : "Review"}
                </ButtonNext>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
