import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import {
  ACCOUNTANT_CLIENT_SUMMARY_SECTIONS,
  countPracticeClientsByKind,
  countPracticeClientsByView,
  getAccountantClientListPath,
  type AccountantClientSummaryLink,
} from "../../data/accountantPracticeClientsData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import "./accountant-home-summary.css";

function SummaryLink({ link }: { link: AccountantClientSummaryLink }) {
  const navigate = useNavigate();
  const { dismissChatIfOpen } = useAskSageCopilot();
  const { setSelectedAppId, clearSelectedClient } = useNavigationPreferences();
  const count = countPracticeClientsByView(link.id);
  const href = getAccountantClientListPath(link.id);
  const label = `${count} ${link.label}`;

  const openFilteredList = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button === 1) {
      return;
    }

    event.preventDefault();
    dismissChatIfOpen();
    clearSelectedClient();
    setSelectedAppId("client-management");
    navigate(href);
  };

  return (
    <span
      className={
        link.tone === "negative"
          ? "accountant-home-summary__link accountant-home-summary__link--negative"
          : "accountant-home-summary__link"
      }
    >
      <Link
        href={href}
        underline="always"
        variant={link.tone === "negative" ? "negative" : "subtle"}
        onClick={openFilteredList}
        ariaLabel={`View ${label} in the client list`}
      >
        {label}
      </Link>
    </span>
  );
}

function SummarySection({
  title,
  links,
}: {
  title: string;
  links: AccountantClientSummaryLink[];
}) {
  const headingId = `accountant-home-summary-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <section className="accountant-home-summary__section" aria-labelledby={headingId}>
      <Typography id={headingId} variant="h3" as="h3" mb={1}>
        {title}
      </Typography>
      <ul className="accountant-home-summary__links">
        {links.map((link) => (
          <li key={link.id}>
            <SummaryLink link={link} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Accountant Home — practice Client summary rail from the Accountants Vision file.
 */
export default function AccountantHomeSummary() {
  const clientCount = countPracticeClientsByKind("client");
  const prospectCount = countPracticeClientsByKind("prospect");

  return (
    <section className="accountant-home-summary" aria-labelledby="accountant-home-summary-title">
      <header className="accountant-home-summary__header">
        <Typography id="accountant-home-summary-title" variant="h2" as="h2" mb={0}>
          Client summary
        </Typography>
        <div className="accountant-home-summary__pills">
          <span className="accountant-home-summary__pill">{`${clientCount} Clients`}</span>
          <span className="accountant-home-summary__pill">{`${prospectCount} Prospects`}</span>
        </div>
      </header>

      {ACCOUNTANT_CLIENT_SUMMARY_SECTIONS.map((section) => (
        <SummarySection key={section.id} title={section.title} links={section.links} />
      ))}
    </section>
  );
}
