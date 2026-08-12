import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import {
  formatBankConnectionDetail,
  getConnectionsPageItems,
} from "../../data/connectionsPageData";
import "./connections.css";
import "./settings-page.css";

/**
 * Personal → Connections settings.
 * Lists the services feeding the Business feed (Gmail, bank accounts, HMRC).
 * Deep-link with #gmail / #barclays-current / #hmrc from the feed connector stack.
 */
export default function ConnectionsPage() {
  const { hash } = useLocation();
  const items = getConnectionsPageItems();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const el = document.getElementById(`connection-${id}`);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [hash]);

  return (
    <div className="product-shell-page settings-page connections-page">
      <header className="connections-page__header">
        <Typography variant="h1" as="h1" mb={1}>
          Connections
        </Typography>
        <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
          Manage the apps and services that feed your Business feed — email,
          banking, and tax.
        </Typography>
      </header>

      <ul className="connections-page__list" aria-label="Connected services">
        {items.map((item) => {
          if (item.kind === "service") {
            const { connector } = item;
            const isHighlighted = hash === `#${connector.id}`;

            return (
              <li
                key={connector.id}
                id={`connection-${connector.id}`}
                className={[
                  "connections-page__item",
                  isHighlighted ? "connections-page__item--highlighted" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="connections-page__identity">
                  <img
                    className={`connections-page__logo connections-page__logo--${connector.id}`}
                    src={connector.src}
                    alt=""
                    width={40}
                    height={40}
                  />
                  <div className="connections-page__copy">
                    <div className="connections-page__title-row">
                      <Typography variant="h2" as="h2" m={0}>
                        {connector.label}
                      </Typography>
                      <Pill pillRole="status" size="S" colorVariant="positive" fill>
                        Connected
                      </Pill>
                    </div>
                    <Typography
                      variant="p"
                      as="p"
                      m={0}
                      color="var(--product-shell-ink-muted)"
                    >
                      {connector.category}
                    </Typography>
                    <Typography variant="p" as="p" m={0} mt={1}>
                      {connector.detail}
                    </Typography>
                  </div>
                </div>

                <ButtonNext
                  buttonType="tertiary"
                  size="small"
                  onClick={() => undefined}
                >
                  Disconnect
                </ButtonNext>
              </li>
            );
          }

          const { account } = item;
          const isHighlighted = hash === `#${account.id}`;

          return (
            <li
              key={account.id}
              id={`connection-${account.id}`}
              className={[
                "connections-page__item",
                isHighlighted ? "connections-page__item--highlighted" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="connections-page__identity">
                <BankInstitutionLogo
                  className="connections-page__institution-logo"
                  institutionDomains={[account.institutionDomain]}
                />
                <div className="connections-page__copy">
                  <div className="connections-page__title-row">
                    <Typography variant="h2" as="h2" m={0}>
                      {account.name}
                    </Typography>
                    <Pill pillRole="status" size="S" colorVariant="positive" fill>
                      Connected
                    </Pill>
                  </div>
                  <Typography
                    variant="p"
                    as="p"
                    m={0}
                    color="var(--product-shell-ink-muted)"
                  >
                    {account.accountType}
                  </Typography>
                  <Typography variant="p" as="p" m={0} mt={1}>
                    {formatBankConnectionDetail(account)}
                  </Typography>
                </div>
              </div>

              <ButtonNext
                buttonType="tertiary"
                size="small"
                onClick={() => undefined}
              >
                Disconnect
              </ButtonNext>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
