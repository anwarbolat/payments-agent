import Typography from "carbon-react/lib/components/typography";
import { IconArrowRight } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_ACTIVITY_ITEMS } from "./vatReturnPageData";

export default function VatRecentActivity() {
  return (
    <section className="vat-activity" aria-labelledby="vat-activity-title">
      <Typography
        id="vat-activity-title"
        className="vat-activity__heading"
        variant="strong"
        as="h2"
        mb={0}
      >
        Recent VAT activity
      </Typography>
      <div className="vat-activity__timeline">
        <ol className="vat-activity__list">
          {VAT_ACTIVITY_ITEMS.map((item) => (
            <li key={item.id} className="vat-activity__item">
              <button
                type="button"
                className="vat-activity__item-button"
                aria-label={`View activity: ${item.title}. Actioned by ${item.actor}. ${item.preview}`}
              >
                <span className="vat-activity__metadata">
                  <span className="vat-activity__actor-label">{item.actor}</span>
                  <Typography
                    className="vat-activity__time"
                    variant="small"
                    as="span"
                    mb={0}
                  >
                    {item.timestamp}
                  </Typography>
                </span>
                <Typography
                  className="vat-activity__title"
                  variant="p"
                  as="span"
                  mb={0}
                >
                  {item.title}
                </Typography>
                <span className="vat-activity__preview">{item.preview}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="vat-activity__view-all">
          View activity
          <ShellIcon icon={IconArrowRight} size={16} />
        </button>
      </div>
    </section>
  );
}
