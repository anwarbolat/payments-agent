import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Icon from "carbon-react/lib/components/icon";
import Portrait from "carbon-react/lib/components/portrait";
import Tooltip from "carbon-react/lib/components/tooltip";
import { IconBell, IconPlug, IconRss, type Icon as TablerIcon } from "@tabler/icons-react";
import { AGENT_HUB_FEED_CONNECTORS } from "../../data/agentHubData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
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

/**
 * Stacked connector brand marks for services feeding the Business feed,
 * plus a separate horizontal ActionPopover for feed-level actions.
 * Each mark opens Personal → Connections in settings.
 */
export function AgentHubFeedAccess() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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
        {AGENT_HUB_FEED_CONNECTORS.map((connector) => (
          <span key={connector.id} className="agent-hub-feed-access__avatar">
            <Tooltip
              message={connector.tooltip}
              position="top"
              bgColor="var(--colorsComponentsLeftnavWinterStandardBackground, #00141e)"
              fontColor="var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)"
            >
              <button
                type="button"
                className="agent-hub-feed-access__avatar-button"
                aria-label={`${connector.label}: ${connector.tooltip}. Open Connections settings.`}
                onClick={() => openConnections(connector.id)}
              >
                <Portrait
                  className={[
                    "agent-hub-feed-access__portrait",
                    "agent-hub-feed-access__portrait--connector",
                    `agent-hub-feed-access__portrait--${connector.id}`,
                  ].join(" ")}
                  size="S"
                  shape="circle"
                  src={connector.src}
                  alt=""
                />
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
                <Icon type="ellipsis_horizontal" />
              </button>
            );
          }}
        >
          {/* PROTOTYPE: manage connections opens Connections; other actions are placeholders */}
          <ActionPopoverItem onClick={() => openConnections()}>
            {menuItemLabel(IconPlug, "Manage connections")}
          </ActionPopoverItem>
          <ActionPopoverItem onClick={() => undefined}>
            {menuItemLabel(IconRss, "Manage feed")}
          </ActionPopoverItem>
          <ActionPopoverItem onClick={() => undefined}>
            {menuItemLabel(IconBell, "Notification settings")}
          </ActionPopoverItem>
        </ActionPopover>
      </div>
    </div>
  );
}
