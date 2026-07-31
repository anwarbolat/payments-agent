import Typography from "carbon-react/lib/components/typography";
import { IconArrowRight } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { VAT_ACTIVITY_ITEMS } from "./vatReturnPageData";

export default function VatRecentActivity() {
  return (
    <section className="vat-activity" aria-labelledby="vat-activity-title">
      <Typography id="vat-activity-title" variant="h2" as="h2" m={0}>
        Recent VAT activity
      </Typography>
      <div className="vat-activity__timeline">
        <ol className="vat-activity__list">
          {VAT_ACTIVITY_ITEMS.map((item) => (
            <li key={item.id} className="vat-activity__item">
              <time className="vat-activity__time">{item.timestamp}</time>
              <span className="vat-activity__title">{item.title}</span>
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
