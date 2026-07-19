import { Plus } from "lucide-react";
import Portrait from "carbon-react/lib/components/portrait";
import Tooltip from "carbon-react/lib/components/tooltip";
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
 * Stacked avatars for who can access the Business inbox.
 * Hover (or focus) a portrait to see their name.
 * Trailing plus is a placeholder invite control — not wired yet.
 */
export function AgentHubFeedAccess() {
  return (
    <div className="agent-hub-feed-access">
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
    </div>
  );
}
