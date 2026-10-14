import { useMemo, useRef, useState, type Ref } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import {
  IconAdjustmentsHorizontal,
  IconCheck,
  IconChevronLeft,
  IconDots,
  IconEdit,
  IconX,
} from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { AskSageChatItem } from "../../data/askSageCopilotData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import CopilotConversationsSettings from "./CopilotConversationsSettings";

/** Prefer a fuller list here than the old popover’s five-item cap. */
const HISTORY_LIMIT = 20;

type ConversationsPanel = "history" | "settings";

type CopilotConversationsHistoryProps = {
  /**
   * `panel` — full-width replacement opened from the Recents button (docked sidebar).
   * `rail` — persistent left list beside chat when Copilot is maximised.
   */
  layout?: "panel" | "rail";
  /** Highlight the open conversation in the list (rail layout). */
  selectedChatId?: string | null;
  /** Open on settings when the rail is revealed from a header Settings control. */
  initialPanel?: ConversationsPanel;
  /** Keep the maximised header Settings active state in sync when leaving settings. */
  onLeaveSettings?: () => void;
  onBack?: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
};

type RenameDraft = {
  id: string;
  name: string;
};

type ConversationRowProps = {
  item: AskSageChatItem;
  isSelected?: boolean;
  onSelect: () => void;
  onRename: () => void;
};

type ConversationRenameInputProps = {
  draft: RenameDraft;
  inputRef: Ref<HTMLInputElement>;
  onChange: (name: string) => void;
  onCommit: () => void;
  onCancel: () => void;
};

/**
 * Inline rename field — Enter / Escape / blur, plus confirm (tick) and cancel (×)
 * actions to the right (same idea as client-folder rename, with explicit controls).
 */
function ConversationRenameInput({
  draft,
  inputRef,
  onChange,
  onCommit,
  onCancel,
}: ConversationRenameInputProps) {
  return (
    <div className="ask-sage__conversations-row ask-sage__conversations-row--editing">
      <input
        ref={inputRef}
        className="ask-sage__conversations-rename-input"
        type="text"
        value={draft.name}
        aria-label="Conversation name"
        autoFocus
        onFocus={(event) => {
          event.currentTarget.select();
        }}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onCommit();
          }
          if (event.key === "Escape") {
            event.preventDefault();
            onCancel();
          }
        }}
        onBlur={(event) => {
          // Skip blur-commit when focus moves to tick / × so the click can run.
          const next = event.relatedTarget;
          if (next instanceof Node && event.currentTarget.parentElement?.contains(next)) {
            return;
          }
          onCommit();
        }}
      />
      <div className="ask-sage__conversations-rename-actions">
        <button
          type="button"
          className="ask-sage__conversations-menu-button"
          aria-label="Save name"
          // mousedown keeps the input from blurring before the click lands
          onMouseDown={(event) => event.preventDefault()}
          onClick={onCommit}
        >
          <ShellIcon icon={IconCheck} size={16} />
        </button>
        <button
          type="button"
          className="ask-sage__conversations-menu-button"
          aria-label="Cancel rename"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onCancel}
        >
          <ShellIcon icon={IconX} size={16} />
        </button>
      </div>
    </div>
  );
}

/**
 * One history row: title opens the chat; hover reveals a ⋯ ActionPopover.
 * Think of it like a Figma list item with an overflow menu that only shows on hover.
 */
function ConversationRow({ item, isSelected = false, onSelect, onRename }: ConversationRowProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div
      className={[
        "ask-sage__conversations-row",
        isSelected ? "ask-sage__conversations-row--selected" : "",
        isMenuOpen ? "ask-sage__conversations-row--menu-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        className="ask-sage__conversations-item"
        aria-current={isSelected ? "true" : undefined}
        onClick={onSelect}
      >
        {item.title}
      </button>
      <span className="ask-sage__conversations-row-menu">
        <ActionPopover
          aria-label={`More actions for ${item.title}`}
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
                className="ask-sage__conversations-menu-button"
                tabIndex={tabIndex}
                data-element={dataElement}
                aria-haspopup={ariaHasPopup as "true"}
                aria-expanded={ariaExpanded === "true"}
                {...restAria}
              >
                <ShellIcon icon={IconDots} size={16} />
              </button>
            );
          }}
        >
          <ActionPopoverItem onClick={onRename}>Rename</ActionPopoverItem>
          {/* PROTOTYPE: delete is visual only until wired to chat persistence */}
          <ActionPopoverItem onClick={() => undefined}>Delete</ActionPopoverItem>
        </ActionPopover>
      </span>
    </div>
  );
}

/**
 * Conversation history — either a full-panel overlay (docked Recents button)
 * or a persistent left rail beside chat when Copilot is maximised.
 */
export default function CopilotConversationsHistory({
  layout = "panel",
  selectedChatId = null,
  initialPanel = "history",
  onLeaveSettings,
  onBack,
  onNewChat,
  onSelectChat,
}: CopilotConversationsHistoryProps) {
  const { recentChats, renameRecentChat } = useAskSageCopilot();
  const [panel, setPanel] = useState<ConversationsPanel>(initialPanel);
  const [renameDraft, setRenameDraft] = useState<RenameDraft | null>(null);
  const renameDraftRef = useRef<RenameDraft | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const isRail = layout === "rail";

  const leaveSettings = () => {
    setPanel("history");
    onLeaveSettings?.();
  };

  // Prototype: keep the history panel to a single “Today” bucket.
  const todayChats = useMemo(
    () =>
      recentChats
        .filter((chat) => chat.meta.trim().toLowerCase() === "today")
        .slice(0, HISTORY_LIMIT),
    [recentChats],
  );

  if (panel === "settings") {
    // Settings owns the conversations flex shell. Avoid an unstyled wrapper —
    // that broke min-height:0 and stopped the settings body from scrolling.
    if (isRail) {
      return (
        <div className="ask-sage__conversations--rail">
          <CopilotConversationsSettings onBack={leaveSettings} />
        </div>
      );
    }
    return <CopilotConversationsSettings onBack={leaveSettings} />;
  }

  const startRename = (item: AskSageChatItem) => {
    const nextDraft = { id: item.id, name: item.title };
    renameDraftRef.current = nextDraft;
    setRenameDraft(nextDraft);
  };

  const updateRenameDraftName = (name: string) => {
    setRenameDraft((previous) => {
      if (!previous) {
        return previous;
      }
      const nextDraft = { ...previous, name };
      renameDraftRef.current = nextDraft;
      return nextDraft;
    });
  };

  const commitRename = () => {
    const draft = renameDraftRef.current;
    if (!draft) {
      return;
    }

    renameDraftRef.current = null;
    setRenameDraft(null);
    renameRecentChat(draft.id, draft.name);
  };

  const cancelRename = () => {
    renameDraftRef.current = null;
    setRenameDraft(null);
  };

  return (
    <div
      className={`ask-sage__conversations${isRail ? " ask-sage__conversations--rail" : ""}`}
      aria-label={isRail ? "Recent chats" : undefined}
    >
      <header className="ask-sage__task-header ask-sage__conversations-header">
        <div className="ask-sage__task-header-leading">
          {isRail ? (
            /* Maximised rail — Recents / Settings / New chat live on the chat header so they don’t jump. */
            <h2 className="ask-sage__task-header-title">Recents</h2>
          ) : (
            /* Same labeled-action pattern as Recents: icon + title as one control */
            <button
              type="button"
              className="ask-sage__task-header-action ask-sage__task-header-action--labeled"
              title="Back to chat"
              onClick={onBack}
            >
              <ShellIcon icon={IconChevronLeft} size={18} />
              <span className="ask-sage__recents-trigger-label">Copilot chat</span>
            </button>
          )}
        </div>
        {isRail ? null : (
          <div className="ask-sage__task-header-actions">
            <button
              type="button"
              className="ask-sage__task-header-action"
              aria-label="Settings"
              data-compact-label="Settings"
              onClick={() => setPanel("settings")}
            >
              <ShellIcon icon={IconAdjustmentsHorizontal} size={18} />
            </button>
            <button
              type="button"
              className="ask-sage__task-header-action"
              aria-label="New chat"
              data-compact-label="New chat"
              onClick={onNewChat}
            >
              <ShellIcon icon={IconEdit} size={18} />
            </button>
          </div>
        )}
      </header>

      <div className="ask-sage__conversations-body">
        {todayChats.length === 0 ? (
          <p className="ask-sage__conversations-empty">No conversations yet.</p>
        ) : (
          <section
            className="ask-sage__conversations-group"
            aria-labelledby="ask-sage-conversations-today"
          >
            <h3
              id="ask-sage-conversations-today"
              className="ask-sage__conversations-group-label"
            >
              Today
            </h3>
            <ul className="ask-sage__conversations-list">
              {todayChats.map((item) => (
                <li key={item.id}>
                  {renameDraft?.id === item.id ? (
                    <ConversationRenameInput
                      draft={renameDraft}
                      inputRef={renameInputRef}
                      onChange={updateRenameDraftName}
                      onCommit={commitRename}
                      onCancel={cancelRename}
                    />
                  ) : (
                    <ConversationRow
                      item={item}
                      isSelected={selectedChatId === item.id}
                      onSelect={() => onSelectChat(item.id)}
                      onRename={() => startRename(item)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
