import { ASK_SAGE_CHAT_HISTORY } from "../../data/askSageCopilotData";
import { PRODUCT_SHELL_BUSINESS_FEED } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";

const RECENT_CHATS_LIMIT = 10;

type GlobalNavigationV2ChatsSectionProps = {
  disabled?: boolean;
};

export default function GlobalNavigationV2ChatsSection({
  disabled = false,
}: GlobalNavigationV2ChatsSectionProps) {
  const { selectedId, openExistingChat } = useAskSageCopilot();
  const recentChats = ASK_SAGE_CHAT_HISTORY.slice(0, RECENT_CHATS_LIMIT);

  return (
    <section
      className="global-navigation-v2__chats"
      aria-labelledby="global-navigation-v2-chats-heading"
    >
      <p id="global-navigation-v2-chats-heading" className="global-navigation-v2__parent-label">
        Recent chats and tasks
      </p>
      <ul className="global-navigation-v2__chats-list">
        {recentChats.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={`global-navigation-v2__chat-item${
                selectedId === item.id ? " global-navigation-v2__chat-item--active" : ""
              }`}
              onClick={() => openExistingChat(item.id)}
              disabled={disabled}
            >
              <span className="global-navigation-v2__chat-copy">
                <span className="global-navigation-v2__chat-title">{item.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="global-navigation-v2__chats-view-all"
        disabled={disabled}
      >
        {PRODUCT_SHELL_BUSINESS_FEED.viewAllChatsLabel}
      </button>
    </section>
  );
}
