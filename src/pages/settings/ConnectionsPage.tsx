import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import { AGENT_HUB_FEED_CONNECTORS } from "../../data/agentHubData";
import "./connections.css";
import "./settings-page.css";

/**
 * Personal → Connections settings.
 * Lists the services feeding the Business feed (Gmail, Monzo, HMRC).
 * Deep-link with #gmail / #monzo / #hmrc from the feed connector stack.
 */
export default function ConnectionsPage() {
  const { hash } = useLocation();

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
        {AGENT_HUB_FEED_CONNECTORS.map((connector) => {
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

              {/* PROTOTYPE: disconnect is a no-op — replace with real revoke flow */}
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
