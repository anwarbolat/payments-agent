import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import {
  IconAdjustmentsHorizontal,
  IconDots,
  IconPlug,
  IconRss,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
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
 * Feed-level actions for the Business feed hero (connections, Copilot control, etc.).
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
