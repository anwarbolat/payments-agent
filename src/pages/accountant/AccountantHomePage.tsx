import Typography from "carbon-react/lib/components/typography";
import { IconBriefcase } from "@tabler/icons-react";
import { ACCOUNTANT_HOME_PAGE } from "../../data/accountantHomeData";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "./accountant-home-page.css";

/** Placeholder Home canvas for Global Navigation V2 — Accountant preview. */
export default function AccountantHomePage() {
  return (
    <div className="product-shell-page accountant-home-page" aria-label="Home">
      <header className="accountant-home-page__header">
        <Typography variant="h1" as="h1" mb={1}>
          {ACCOUNTANT_HOME_PAGE.title}
        </Typography>
        <Typography variant="p" as="p" m={0} color="blackOpacity65">
          {ACCOUNTANT_HOME_PAGE.description}
        </Typography>
      </header>

      <div className="accountant-home-page__placeholder" role="status">
        <span className="accountant-home-page__placeholder-icon" aria-hidden>
          <ShellIcon icon={IconBriefcase} size={24} />
        </span>
        <Typography variant="h3" as="h2" mb={1} className="accountant-home-page__placeholder-title">
          {ACCOUNTANT_HOME_PAGE.placeholderTitle}
        </Typography>
        <Typography
          variant="p"
          as="p"
          m={0}
          color="blackOpacity65"
          className="accountant-home-page__placeholder-description"
        >
          {ACCOUNTANT_HOME_PAGE.placeholderDescription}
        </Typography>
      </div>
    </div>
  );
}
