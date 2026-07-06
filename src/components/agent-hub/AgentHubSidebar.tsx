import Icon from "carbon-react/lib/components/icon";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import {
  AGENT_HUB_CHAT_HISTORY,
  AGENT_HUB_NAV_AGENTS,
} from "../../data/agentHubData";

export default function AgentHubSidebar() {
  return (
    <nav className="agent-hub-sidebar" aria-label="Agent Hub navigation">
      <button type="button" className="agent-hub-sidebar__collapse" aria-label="Collapse navigation">
        <Icon type="box_arrow_left" aria-hidden />
      </button>

      <div className="agent-hub-sidebar__body">
        <section className="agent-hub-sidebar__section" aria-labelledby="agent-hub-agents-heading">
          <Typography
            id="agent-hub-agents-heading"
            className="agent-hub-sidebar__section-heading"
            variant="strong"
            as="h2"
            mb={0}
          >
            Agents
          </Typography>

          <div className="agent-hub-sidebar__nav-list">
            {AGENT_HUB_NAV_AGENTS.map((agent) => (
              <button
                key={agent.id}
                type="button"
                className="agent-hub-sidebar__nav-item agent-hub-sidebar__nav-item--agent"
              >
                <Icon
                  type="support_online"
                  color="var(--colorsUtilityYin065)"
                  fontSize="small"
                  aria-hidden
                />
                <span className="agent-hub-sidebar__nav-item-title">{agent.label}</span>
              </button>
            ))}
          </div>

          <div className="agent-hub-sidebar__footer">
            <Link href="#manage-agents" onClick={(event) => event.preventDefault()}>
              Manage agents
            </Link>
          </div>
        </section>

        <section className="agent-hub-sidebar__section" aria-labelledby="agent-hub-chat-heading">
          <Typography
            id="agent-hub-chat-heading"
            className="agent-hub-sidebar__section-heading"
            variant="strong"
            as="h2"
            mb={0}
          >
            Chat history
          </Typography>

          <div className="agent-hub-sidebar__nav-list">
            {AGENT_HUB_CHAT_HISTORY.map((chat) => (
              <button
                key={chat.id}
                type="button"
                className="agent-hub-sidebar__nav-item agent-hub-sidebar__nav-item--chat"
              >
                <Icon
                  type="chat_notes"
                  color="var(--colorsUtilityYin065)"
                  fontSize="small"
                  aria-hidden
                />
                <span className="agent-hub-sidebar__nav-item-text">
                  <span className="agent-hub-sidebar__nav-item-title">{chat.title}</span>
                  <span className="agent-hub-sidebar__nav-item-meta">{chat.timestamp}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="agent-hub-sidebar__footer">
            <Link href="#older-chats" onClick={(event) => event.preventDefault()}>
              View older chats
            </Link>
          </div>
        </section>
      </div>
    </nav>
  );
}
