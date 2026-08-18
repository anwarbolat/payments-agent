import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Portrait from "carbon-react/lib/components/portrait";
import Tooltip from "carbon-react/lib/components/tooltip";
import {
  IconAdjustmentsHorizontal,
  IconBuildingBank,
  IconDots,
  IconPlug,
  IconRss,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import {
  getAgentHubFeedConnectors,
  type AgentHubFeedConnector,
} from "../../data/agentHubData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { getLogoKitUrl } from "../../utils/logoKit";
import ShellIcon from "../product-shell/ShellIcon";

/**
 * Carbon types ActionPopoverItem children as `string`. Tabler icons are cast
 * the same way as on task tiles — runtime accepts React nodes.
 */
function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="agent-hub-feed-access__menu-item">
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

type FeedConnectorPortraitProps = {
  connector: AgentHubFeedConnector;
};

function FeedConnectorPortrait({ connector }: FeedConnectorPortraitProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const bankLogoUrl = connector.institutionDomain
    ? getLogoKitUrl(connector.institutionDomain, 32)
    : null;
  const portraitClassName = [
    "agent-hub-feed-access__portrait",
    "agent-hub-feed-access__portrait--connector",
    connector.institutionDomain
      ? "agent-hub-feed-access__portrait--bank"
      : `agent-hub-feed-access__portrait--${connector.id}`,
  ].join(" ");

  if (connector.institutionDomain && bankLogoUrl && !logoFailed) {
    return (
      <span className={portraitClassName}>
        <img
          src={bankLogoUrl}
          alt=""
          width={32}
          height={32}
          loading="lazy"
          onError={() => setLogoFailed(true)}
        />
      </span>
    );
  }

  if (connector.institutionDomain && logoFailed) {
    return (
      <span className={portraitClassName}>
        <ShellIcon icon={IconBuildingBank} size={16} />
      </span>
    );
  }

  return (
    <Portrait
      className={portraitClassName}
      size="S"
      shape="circle"
      src={connector.src ?? ""}
      alt=""
    />
  );
}

/**
 * Stacked connector brand marks for services feeding the Business feed,
 * plus a separate horizontal ActionPopover for feed-level actions.
 * Each mark opens Bookkeeping → Banking in settings.
 */
export function AgentHubFeedAccess() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const connectors = getAgentHubFeedConnectors();

  const openConnections = (connectorId?: string) => {
    const hash = connectorId ? `#${connectorId}` : "";
    navigate(`${PRODUCT_SHELL_ROUTES.connections}${hash}`);
  };

  return (
    <div
      className={[
        "agent-hub-feed-access",
        isMenuOpen ? "agent-hub-feed-access--menu-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className="agent-hub-feed-access__stack"
        aria-label="Connected services for this feed"
      >
        {connectors.map((connector) => (
          <span key={connector.id} className="agent-hub-feed-access__avatar">
            <Tooltip
              message={connector.tooltip}
              position="top"
              bgColor="var(--colorsUtilityYin100, #000000)"
              fontColor="var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)"
            >
              <button
                type="button"
                className="agent-hub-feed-access__avatar-button"
                aria-label={`${connector.label}: ${connector.tooltip}. Open Connections settings.`}
                onClick={() => openConnections(connector.id)}
              >
                <FeedConnectorPortrait connector={connector} />
              </button>
            </Tooltip>
          </span>
        ))}
      </div>

      <div className="agent-hub-feed-access__menu">
        <ActionPopover
          aria-label="Business feed actions"
          rightAlignMenu
          onOpen={() => setIsMenuOpen(true)}
          onClose={() => setIsMenuOpen(false)}
          renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
            const {
              "aria-expanded": ariaExpanded,
              "aria-haspopup": ariaHasPopup,
              ...restAria
            } = ariaAttributes;

            return (
              <button
                type="button"
                className="agent-hub-feed-access__menu-button"
                tabIndex={tabIndex}
                data-element={dataElement}
                aria-haspopup={ariaHasPopup as "true"}
                aria-expanded={ariaExpanded === "true"}
                aria-label="Business feed actions"
                {...restAria}
              >
                <ShellIcon icon={IconDots} size={20} />
              </button>
            );
          }}
        >
          {/* PROTOTYPE: manage connections opens Connections; other actions are placeholders */}
          <ActionPopoverItem onClick={() => openConnections()}>
            {menuItemLabel(IconPlug, "Manage connections")}
          </ActionPopoverItem>
          <ActionPopoverItem
            onClick={() => navigate(`${PRODUCT_SHELL_ROUTES.connections}#copilot-control`)}
          >
            {menuItemLabel(IconAdjustmentsHorizontal, "Set Copilot Control")}
          </ActionPopoverItem>
          <ActionPopoverItem onClick={() => undefined}>
            {menuItemLabel(IconRss, "Manage feed")}
          </ActionPopoverItem>
        </ActionPopover>
      </div>
    </div>
  );
}
