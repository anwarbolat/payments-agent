import Typography from "carbon-react/lib/components/typography";
import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "./vat-overview-page.css";

export default function VatOverviewPageV3() {
  return (
    <div className="product-shell-page vat-overview-v3">
      <Typography variant="h1" as="h1" m={0}>
        VAT
      </Typography>

      <section className="vat-overview-v3__returns" aria-labelledby="vat-returns-title">
        <Typography id="vat-returns-title" variant="h2" as="h2" m={0}>
          VAT returns
        </Typography>

        <Link to="/spend/vat/2026-q2" className="vat-overview-v3__return-row">
          <span className="vat-overview-v3__return-copy">
            <span className="vat-overview-v3__return-title">Q2 2026</span>
            <span className="vat-overview-v3__return-period">1 April – 30 June 2026</span>
          </span>
          <span className="vat-overview-v3__return-status">Actions to review</span>
          <span className="vat-overview-v3__return-amount">£15,470.00</span>
          <ShellIcon icon={IconChevronRight} size={16} />
        </Link>
      </section>
    </div>
  );
}
