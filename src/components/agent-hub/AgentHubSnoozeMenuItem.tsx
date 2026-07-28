import type { ReactElement } from "react";
import {
  ActionPopoverDivider,
  ActionPopoverItem,
  ActionPopoverMenu,
} from "carbon-react/lib/components/action-popover";
import { IconCaretRightFilled, IconClock } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import {
  formatAgentHubSnoozeOptionTime,
  type AgentHubSnoozeOption,
} from "../../data/agentHubSnoozeOptions";
import "./agent-hub.css";

type AgentHubSnoozeMenuItemProps = {
  /** Presets built when the host menu renders, so return times stay relative to now. */
  options: AgentHubSnoozeOption[];
  snoozed?: boolean;
  onSnooze: (option: AgentHubSnoozeOption) => void;
  onChooseDate: () => void;
  onUnsnooze?: () => void;
};

/**
 * Carbon types ActionPopoverItem children as `string`. Tabler icons match the
 * product shell; a fixed icon slot keeps labels column-aligned with Pin / Delete.
 * Carbon's submenu chevron is Sage-only, so we hide it and render Tabler's caret.
 */
function snoozeTriggerLabel() {
  return (
    <span className="agent-hub-priority-pod__menu-item agent-hub-priority-pod__menu-item--submenu">
      <span className="agent-hub-priority-pod__menu-item-icon" aria-hidden>
        <ShellIcon icon={IconClock} size={16} />
      </span>
      <span className="agent-hub-priority-pod__menu-item-label">Snooze</span>
      <span className="agent-hub-priority-pod__menu-item-caret" aria-hidden>
        <ShellIcon icon={IconCaretRightFilled} size={16} />
      </span>
    </span>
  ) as unknown as string;
}

function snoozeOptionLabel(label: string, returnTime: string) {
  return (
    <span className="agent-hub-snooze-option">
      <span className="agent-hub-snooze-option__label">{label}</span>
      <span className="agent-hub-snooze-option__time">{returnTime}</span>
    </span>
  ) as unknown as string;
}

/**
 * Builds a Snooze ActionPopoverItem (presets, date picker, Unsnooze).
 *
 * Must be called as a function inside ActionPopover — Carbon only accepts direct
 * ActionPopoverItem / ActionPopoverDivider children, so a wrapper component crashes.
 */
export function createAgentHubSnoozeMenuItem({
  options,
  snoozed = false,
  onSnooze,
  onChooseDate,
  onUnsnooze,
}: AgentHubSnoozeMenuItemProps): ReactElement {
  return (
    <ActionPopoverItem
      submenu={
        <ActionPopoverMenu>
          {options.map((option) => (
            <ActionPopoverItem key={option.id} onClick={() => onSnooze(option)}>
              {snoozeOptionLabel(option.label, formatAgentHubSnoozeOptionTime(option))}
            </ActionPopoverItem>
          ))}
          <ActionPopoverItem onClick={onChooseDate}>Choose a date</ActionPopoverItem>
          <ActionPopoverDivider />
          <ActionPopoverItem disabled={!snoozed} onClick={() => onUnsnooze?.()}>
            Unsnooze
          </ActionPopoverItem>
        </ActionPopoverMenu>
      }
    >
      {snoozeTriggerLabel()}
    </ActionPopoverItem>
  );
}
