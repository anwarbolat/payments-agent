import { useEffect, useId, useRef, useState } from "react";
import { IconHistory } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { ASK_SAGE_CHAT_HISTORY } from "../../data/askSageCopilotData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";

/** Show at most the five most recent conversations. */
const RECENTS_LIMIT = 5;

type CopilotRecentsMenuProps = {
  /**
   * Visible label beside the history icon (e.g. "Recents" on a new chat,
   * or the active conversation title). When omitted, the trigger is icon-only.
   */
  label?: string;
};

/**
 * Recent chats switcher in the Copilot header.
 * Opens a popover of the five most recent conversations; picking one
 * swaps the active chat in place without leaving the screen.
 */
export default function CopilotRecentsMenu({ label }: CopilotRecentsMenuProps) {
  const { openExistingChat, selectedId } = useAskSageCopilot();
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const hasLabel = Boolean(label?.trim());

  const recents = ASK_SAGE_CHAT_HISTORY.slice(0, RECENTS_LIMIT);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleSelect = (id: string) => {
    setOpen(false);
    openExistingChat(id);
  };

  return (
    <div ref={wrapRef} className={`ask-sage__recents${hasLabel ? " ask-sage__recents--labeled" : ""}`}>
      <button
        ref={triggerRef}
        type="button"
        className={
          hasLabel
            ? "ask-sage__task-header-action ask-sage__task-header-action--labeled"
            : "ask-sage__task-header-action"
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={hasLabel ? undefined : "Recent chats"}
        title={hasLabel ? label : "Recent chats"}
        onClick={() => setOpen((value) => !value)}
      >
        <ShellIcon icon={IconHistory} size={18} />
        {hasLabel ? <span className="ask-sage__recents-trigger-label">{label}</span> : null}
      </button>

      {open ? (
        <div id={menuId} className="ask-sage__recents-menu" role="menu" aria-label="Recent chats">
          <p className="ask-sage__recents-menu-label">Recent chats</p>
          <ul className="ask-sage__recents-list">
            {recents.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={selectedId === item.id}
                  className={`ask-sage__recents-item${
                    selectedId === item.id ? " ask-sage__recents-item--active" : ""
                  }`}
                  onClick={() => handleSelect(item.id)}
                >
                  <span className="ask-sage__recents-item-title">{item.title}</span>
                  <span className="ask-sage__recents-item-meta">{item.meta}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
