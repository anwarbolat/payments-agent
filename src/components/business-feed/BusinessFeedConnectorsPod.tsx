import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { IconBuildingBank } from "@tabler/icons-react";
import {
  formatBusinessFeedConnectorsRailSummary,
  getBusinessFeedConnectorsRail,
  type BusinessFeedBankRailAccount,
  type BusinessFeedConnectorRailItem,
} from "../../data/businessFeedConnectorsRailData";
import type { AgentHubFeedConnector } from "../../data/agentHubData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";
import { getLogoKitUrl } from "../../utils/logoKit";

/** Match `.business-feed-connectors__icon-wrap` / service connector marks (32px). */
const RAIL_LOGO_SIZE = 32;
function ServiceConnectorIcon({ connector }: { connector: AgentHubFeedConnector }) {
  const [logoFailed, setLogoFailed] = useState(false);

  if (connector.src) {
    return (
      <img
        className="business-feed-connectors__icon"
        src={connector.src}
        alt=""
        width={32}
        height={32}
        loading="lazy"
      />
    );
  }

  if (connector.institutionDomain) {
    const logoUrl = getLogoKitUrl(connector.institutionDomain, 32);
    if (logoUrl && !logoFailed) {
      return (
        <img
          className="business-feed-connectors__icon"
          src={logoUrl}
          alt=""
          width={32}
          height={32}
          loading="lazy"
          onError={() => setLogoFailed(true)}
        />
      );
    }
  }

  return (
    <ShellIcon
      icon={IconBuildingBank}
      size={16}
      className="business-feed-connectors__icon-fallback"
    />
  );
}

function BankRailLogo({ account }: { account: BusinessFeedBankRailAccount }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = getLogoKitUrl(account.institutionDomain, RAIL_LOGO_SIZE);

  const mark =
    logoUrl && !logoFailed ? (
      <img
        src={logoUrl}
        alt=""
        width={RAIL_LOGO_SIZE}
        height={RAIL_LOGO_SIZE}
        loading="lazy"
        onError={() => setLogoFailed(true)}
      />
    ) : (
      <ShellIcon icon={IconBuildingBank} size={16} />
    );

  return <span className="business-feed-connectors__logo-stack-item">{mark}</span>;
}

function BusinessFeedBankLogoStack({ accounts }: { accounts: BusinessFeedBankRailAccount[] }) {
  return (
    <span className="business-feed-connectors__logo-stack" aria-hidden>
      {accounts.map((account) => (
        <BankRailLogo key={account.id} account={account} />
      ))}
    </span>
  );
}

function formatConnectedBanksLabel(accounts: BusinessFeedBankRailAccount[]): string {
  return accounts.map((account) => account.name).join(" · ");
}

function ConnectorRailRow({ item }: { item: BusinessFeedConnectorRailItem }) {
  if (item.kind === "service") {
    const { connector } = item;
    return (
      <>
        <span className="business-feed-connectors__icon-wrap" aria-hidden>
          <ServiceConnectorIcon connector={connector} />
        </span>
        <Typography className="business-feed-connectors__name" variant="strong" as="span" mb={0}>
          {connector.label}
        </Typography>
      </>
    );
  }

  const connectedBanksLabel = formatConnectedBanksLabel(item.accounts);

  return (
    <>
      <span
        className="business-feed-connectors__icon-wrap business-feed-connectors__icon-wrap--stack"
        data-tooltip={connectedBanksLabel}
        aria-label={connectedBanksLabel}
        tabIndex={0}
      >
        <BusinessFeedBankLogoStack accounts={item.accounts} />
      </span>
      <Typography className="business-feed-connectors__name" variant="strong" as="span" mb={0}>
        {item.label}
      </Typography>
    </>
  );
}

/**
 * Business Feed rail — connected services beneath Agents.
 */
export default function BusinessFeedConnectorsPod() {
  const railItems = useMemo(() => getBusinessFeedConnectorsRail(), []);
  const summary = formatBusinessFeedConnectorsRailSummary(railItems.length);

  return (
    <section
      className="business-feed-connectors"
      aria-labelledby="business-feed-connectors-title"
    >
      <div className="business-feed-connectors__surface">
        <header className="business-feed-connectors__header agent-hub-priority-pod__heading">
          <div className="agent-hub-priority-pod__title-row">
            <Typography
              id="business-feed-connectors-title"
              className="agent-hub-priority-pod__title business-feed-connectors__title"
              variant="h3"
              as="h3"
              mb={0}
            >
              Connectors
            </Typography>
          </div>
          <Typography
            className="business-feed-connectors__summary"
            variant="small"
            as="p"
            mb={0}
            color="blackOpacity65"
          >
            {summary}
          </Typography>
        </header>

        <ul className="business-feed-connectors__list">
          {railItems.map((item) => {
            const key =
              item.kind === "service" ? item.connector.id : `banks-${item.accounts.length}`;
            return (
              <li key={key} className="business-feed-connectors__item">
                <ConnectorRailRow item={item} />
              </li>
            );
          })}
        </ul>

        <div className="business-feed-connectors__footer">
          <Link to={PRODUCT_SHELL_ROUTES.connectors} className="business-feed-connectors__link">
            Manage connectors
          </Link>
        </div>
      </div>
    </section>
  );
}
