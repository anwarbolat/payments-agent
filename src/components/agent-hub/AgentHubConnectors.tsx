import Tooltip from "carbon-react/lib/components/tooltip";
import { IconCreditCard, IconBuildingBank, IconMail, type Icon } from "@tabler/icons-react";
import {
  AGENT_HUB_CONNECTORS,
  type AgentHubConnectorIcon,
} from "../../data/agentHubData";
import ShellIcon from "../product-shell/ShellIcon";

const CONNECTOR_ICONS: Record<AgentHubConnectorIcon, Icon> = {
  mail: IconMail,
  landmark: IconBuildingBank,
  "credit-card": IconCreditCard,
};

/**
 * Quiet row under the composer — shows which connectors feed this
 * Business feed (email, banks, payments). Think of it like a Figma
 * “sources” strip under an input: secondary, scannable, not competing
 * with the ask box.
 */
export function AgentHubConnectors() {
  return (
    <div
      className="agent-hub-connectors"
      aria-label="Connectors feeding this feed"
    >
      <span className="agent-hub-connectors__label">Connected:</span>
      <ul className="agent-hub-connectors__list">
        {AGENT_HUB_CONNECTORS.map((connector) => (
          <li key={connector.id} className="agent-hub-connectors__item">
            <Tooltip
              message={`${connector.label} — ${connector.detail}`}
              position="bottom"
              bgColor="var(--colorsComponentsLeftnavWinterStandardBackground, #00141e)"
              fontColor="var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)"
            >
              <span className="agent-hub-connectors__name">
                <ShellIcon
                  icon={CONNECTOR_ICONS[connector.icon]}
                  size={14}
                  strokeWidth={1.5}
                  className="agent-hub-connectors__icon"
                />
                {connector.label}
              </span>
            </Tooltip>
          </li>
        ))}
      </ul>
    </div>
  );
}
