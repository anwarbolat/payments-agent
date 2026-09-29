import { IconHistory } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

type CopilotRecentsMenuProps = {
  /**
   * Visible label beside the history icon (e.g. "Recents" on a new chat,
   * or the active conversation title). When omitted, the trigger is icon-only.
   */
  label?: string;
  /** Opens the full Conversations history view in the chat panel. */
  onOpenHistory: () => void;
};

/**
 * Opens the Conversations history list in the Copilot panel
 * (replaces the previous recents popover).
 */
export default function CopilotRecentsMenu({ label, onOpenHistory }: CopilotRecentsMenuProps) {
  const hasLabel = Boolean(label?.trim());

  return (
    <div className={`ask-sage__recents${hasLabel ? " ask-sage__recents--labeled" : ""}`}>
      <button
        type="button"
        className={
          hasLabel
            ? "ask-sage__task-header-action ask-sage__task-header-action--labeled"
            : "ask-sage__task-header-action"
        }
        aria-label={hasLabel ? undefined : "Conversations"}
        title={hasLabel ? label : "Conversations"}
        onClick={onOpenHistory}
      >
        <ShellIcon icon={IconHistory} size={18} />
        {hasLabel ? <span className="ask-sage__recents-trigger-label">{label}</span> : null}
      </button>
    </div>
  );
}
