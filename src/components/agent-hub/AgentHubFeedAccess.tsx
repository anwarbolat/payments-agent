import { useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Icon from "carbon-react/lib/components/icon";
import Portrait from "carbon-react/lib/components/portrait";
import Tooltip from "carbon-react/lib/components/tooltip";
import { Bell, Plus, Settings2, Users, type LucideIcon } from "lucide-react";
import {
  AGENT_HUB_FEED_ACCESS,
  type AgentHubFeedAccessMember,
} from "../../data/agentHubData";
import ShellIcon from "../product-shell/ShellIcon";

function memberPortraitClassName(member: AgentHubFeedAccessMember) {
  return [
    "agent-hub-feed-access__portrait",
    member.id === "copilot" ? "agent-hub-feed-access__portrait--copilot" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Carbon types ActionPopoverItem children as `string`. Lucide icons are cast
 * the same way as on task tiles — runtime accepts React nodes.
 */
function menuItemLabel(icon: LucideIcon, label: string) {
  return (
    <span className="agent-hub-feed-access__menu-item">
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

/**
 * Stacked avatars for who can access the Business inbox, plus a separate
 * horizontal ActionPopover for inbox-level actions.
 */
export function AgentHubFeedAccess() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div
      className={[
        "agent-hub-feed-access",
        isMenuOpen ? "agent-hub-feed-access--menu-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="agent-hub-feed-access__stack" aria-label="People with access to this inbox">
        {AGENT_HUB_FEED_ACCESS.map((member) => (
          <span key={member.id} className="agent-hub-feed-access__avatar">
            <Tooltip
              message={member.name}
              position="top"
              bgColor="var(--colorsComponentsLeftnavWinterStandardBackground, #00141e)"
              fontColor="var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)"
            >
              <button
                type="button"
                className="agent-hub-feed-access__avatar-button"
                aria-label={member.name}
              >
                <Portrait
                  className={memberPortraitClassName(member)}
                  size="S"
                  shape="circle"
                  initials={member.initials}
                  src={member.src}
                  alt=""
                  variant={member.variant}
                />
              </button>
            </Tooltip>
          </span>
        ))}

        <span className="agent-hub-feed-access__avatar agent-hub-feed-access__avatar--add">
          <Tooltip
            message="Add people"
            position="top"
            bgColor="var(--colorsComponentsLeftnavWinterStandardBackground, #00141e)"
            fontColor="var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)"
          >
            <button
              type="button"
              className="agent-hub-feed-access__avatar-button agent-hub-feed-access__add-button"
              aria-label="Add people"
              // PROTOTYPE: invite flow not hooked up yet
            >
              <span className="agent-hub-feed-access__add-disc" aria-hidden>
                <ShellIcon icon={Plus} size={16} />
              </span>
            </button>
          </Tooltip>
        </span>
      </div>

      <div className="agent-hub-feed-access__menu">
        <ActionPopover
          aria-label="Business inbox actions"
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
                aria-label="Business inbox actions"
                {...restAria}
              >
                <Icon type="ellipsis_horizontal" />
              </button>
            );
          }}
        >
          {/* PROTOTYPE: menu actions are placeholders — wire to manage drawer / settings */}
          <ActionPopoverItem onClick={() => undefined}>
            {menuItemLabel(Settings2, "Manage inbox")}
          </ActionPopoverItem>
          <ActionPopoverItem onClick={() => undefined}>
            {menuItemLabel(Users, "Manage access")}
          </ActionPopoverItem>
          <ActionPopoverItem onClick={() => undefined}>
            {menuItemLabel(Bell, "Notification settings")}
          </ActionPopoverItem>
        </ActionPopover>
      </div>
    </div>
  );
}
