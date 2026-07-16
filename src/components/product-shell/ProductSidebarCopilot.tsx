import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { ArrowLeft, ChevronDown, MessageSquare, Search } from "lucide-react";
import { ASK_SAGE_CHAT_HISTORY, type AskSageChatItem } from "../../data/askSageCopilotData";
import { PRODUCT_SHELL_BUSINESS_FEED, PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "./AskSageCopilotContext";
import ShellIcon from "./ShellIcon";

function matchesQuery(item: AskSageChatItem, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return item.title.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q);
}

type ProductSidebarCopilotProps = {
  disabled?: boolean;
};

/**
 * Drill-down of the product sidebar for Ask Sage Copilot —
 * same dark Leftnav styling as the Rose & Rye product nav.
 */
export default function ProductSidebarCopilot({ disabled = false }: ProductSidebarCopilotProps) {
  const { selectedId, sendPrompt, returnToHub } = useAskSageCopilot();
  const [searchQuery, setSearchQuery] = useState("");
  const [historyOpen, setHistoryOpen] = useState(true);

  const history = useMemo(
    () => ASK_SAGE_CHAT_HISTORY.filter((item) => matchesQuery(item, searchQuery)),
    [searchQuery],
  );

  const handleNewChat = () => {
    returnToHub();
    setSearchQuery("");
  };

  return (
    <>
      <div className="product-shell-sidebar__top">
        <Link
          to={PRODUCT_SHELL_ROUTES.home}
          className="product-shell-sidebar__back"
          aria-label={`Back to product. ${PRODUCT_SHELL_BUSINESS_FEED.label}`}
        >
          <span className="product-shell-sidebar__item-icon" aria-hidden>
            <ShellIcon icon={ArrowLeft} />
          </span>
          <span className="product-shell-sidebar__item-label">{PRODUCT_SHELL_BUSINESS_FEED.label}</span>
        </Link>

        <ButtonNext
          variant="default"
          variantType="primary"
          size="small"
          fullWidth
          onClick={handleNewChat}
          disabled={disabled}
        >
          {PRODUCT_SHELL_BUSINESS_FEED.newTaskLabel}
        </ButtonNext>

        <label className="product-shell-sidebar__chat-search">
          <ShellIcon icon={Search} size={16} className="product-shell-sidebar__chat-search-icon" />
          <input
            className="product-shell-sidebar__chat-search-input"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={PRODUCT_SHELL_BUSINESS_FEED.searchTasksPlaceholder}
            aria-label={PRODUCT_SHELL_BUSINESS_FEED.searchTasksAriaLabel}
            disabled={disabled}
          />
        </label>
      </div>

      <div className="product-shell-sidebar__nav product-shell-sidebar__nav--copilot">
        <section
          className="product-shell-sidebar__chat-section"
          aria-labelledby="product-shell-history-heading"
        >
          <button
            type="button"
            className="product-shell-sidebar__chat-section-toggle"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((open) => !open)}
            disabled={disabled}
          >
            <span id="product-shell-history-heading">{PRODUCT_SHELL_BUSINESS_FEED.recentTasksHeading}</span>
            <ShellIcon
              icon={ChevronDown}
              size={14}
              className={`product-shell-sidebar__chat-section-caret${
                historyOpen ? "" : " product-shell-sidebar__chat-section-caret--collapsed"
              }`}
            />
          </button>
          {historyOpen ? (
            <ul className="product-shell-sidebar__group">
              {history.length === 0 ? (
                <li className="product-shell-sidebar__chat-empty">
                  {PRODUCT_SHELL_BUSINESS_FEED.noMatchingTasks}
                </li>
              ) : (
                history.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`product-shell-sidebar__chat-item${
                        selectedId === item.id ? " product-shell-sidebar__chat-item--active" : ""
                      }`}
                      onClick={() => sendPrompt(item.prompt, item.id)}
                      disabled={disabled}
                    >
                      <span className="product-shell-sidebar__chat-icon" aria-hidden>
                        <ShellIcon icon={MessageSquare} size={16} />
                      </span>
                      <span className="product-shell-sidebar__chat-item-text">
                        <span className="product-shell-sidebar__chat-item-title">{item.title}</span>
                        <span className="product-shell-sidebar__chat-item-meta">{item.meta}</span>
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </section>
      </div>
    </>
  );
}
