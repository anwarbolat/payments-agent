import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  IconCircleCheckFilled,
  IconCircleDotted,
} from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_REVIEW_ITEMS } from "./vatReturnPageData";

export default function VatAttentionCard() {
  const [reviewedIds, setReviewedIds] = useState<ReadonlySet<string>>(() => new Set());
  const allItemsReviewed = reviewedIds.size === VAT_REVIEW_ITEMS.length;

  const reviewNextItem = () => {
    const nextItem = VAT_REVIEW_ITEMS.find((item) => !reviewedIds.has(item.id));
    if (!nextItem) return;

    setReviewedIds((current) => new Set(current).add(nextItem.id));
  };

  return (
    <section className="vat-review-pod" aria-labelledby="vat-review-pod-title">
      <div className="vat-review-pod__heading">
        <Typography
          id="vat-review-pod-title"
          className="vat-review-pod__title"
          variant="h3"
          as="h2"
          m={0}
        >
          Needs your attention
        </Typography>
        <Typography className="vat-review-pod__subtitle" variant="small" as="p" m={0}>
          There are a few things Copilot has prepared for review.
        </Typography>
      </div>

      <ul className="vat-review-pod__steps">
        {VAT_REVIEW_ITEMS.map((item) => {
          const reviewed = reviewedIds.has(item.id);

          return (
            <li
              key={item.id}
              className={`vat-review-pod__step${
                reviewed ? " vat-review-pod__step--complete" : ""
              }`}
            >
              <ShellIcon
                icon={reviewed ? IconCircleCheckFilled : IconCircleDotted}
                size={18}
                className="vat-review-pod__step-icon"
              />
              <span className="vat-review-pod__step-copy">
                <span className="vat-review-pod__step-title">{item.title}</span>
                <span className="vat-review-pod__step-description">{item.description}</span>
              </span>
              <span className="vat-review-pod__sr-only">
                {reviewed ? "Reviewed" : "To review"}
              </span>
            </li>
          );
        })}
      </ul>

      <footer className="vat-review-pod__footer">
        <Typography className="vat-review-pod__estimate" variant="small" as="p" m={0}>
          Estimated time to complete: 5 minutes
        </Typography>

        <div className="vat-review-pod__actions">
          <ButtonNext
            variantType="secondary"
            size="medium"
            disabled={allItemsReviewed}
            onClick={reviewNextItem}
          >
            {allItemsReviewed ? "Review complete" : "Continue review"}
          </ButtonNext>
        </div>
      </footer>
    </section>
  );
}
