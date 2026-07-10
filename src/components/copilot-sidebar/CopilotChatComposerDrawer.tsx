import { useState, type KeyboardEvent, type ReactNode } from "react";
import Badge from "carbon-react/lib/components/badge";
import Typography from "carbon-react/lib/components/typography";

type CopilotChatComposerDrawerProps = {
  /** Content shown when expanded — typically Carbon Pills for selected context */
  children: ReactNode;
  /** Item count shown in the collapsed badge. Required to enable collapse. */
  count: number;
  /** Label next to the count when collapsed (singular form; pluralised automatically) */
  label?: string;
  /** Controlled collapsed state */
  isCollapsed?: boolean;
  /** Uncontrolled default collapsed state */
  defaultIsCollapsed?: boolean;
  onCollapsedChange?: (isCollapsed: boolean) => void;
};

function formatDrawerLabel(label: string, count: number): string {
  if (count === 1) {
    return label.endsWith("s") ? label.slice(0, -1) : label;
  }
  return label.endsWith("s") ? label : `${label}s`;
}

/**
 * Collapsible panel above the chat composer for selected context (e.g. invoice pills).
 * Pattern adapted from Astryx ChatComposerDrawer, composed with Sage Carbon.
 *
 * Expanded: pills + drag-handle affordance to collapse.
 * Collapsed: Carbon Badge counter + label; click to expand.
 */
export function CopilotChatComposerDrawer({
  children,
  count,
  label = "Invoices",
  isCollapsed: controlledCollapsed,
  defaultIsCollapsed = false,
  onCollapsedChange,
}: CopilotChatComposerDrawerProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultIsCollapsed);
  const isControlled = controlledCollapsed !== undefined;
  const isCollapsed = isControlled ? controlledCollapsed : internalCollapsed;
  const displayLabel = formatDrawerLabel(label, count);

  const toggle = () => {
    const next = !isCollapsed;
    if (!isControlled) {
      setInternalCollapsed(next);
    }
    onCollapsedChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  };

  if (count <= 0) {
    return null;
  }

  return (
    <div
      className={`sage-copilot-composer-drawer${
        isCollapsed ? " sage-copilot-composer-drawer--collapsed" : ""
      }`}
      data-component="copilot-composer-drawer"
    >
      <div
        className="sage-copilot-composer-drawer__toggle"
        role="button"
        tabIndex={0}
        aria-expanded={!isCollapsed}
        aria-label={
          isCollapsed
            ? `Expand ${count} ${displayLabel}`
            : `Collapse ${count} ${displayLabel}`
        }
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        <div
          className={`sage-copilot-composer-drawer__summary${
            isCollapsed ? "" : " sage-copilot-composer-drawer__summary--hidden"
          }`}
          aria-hidden={!isCollapsed}
        >
          <span className="sage-copilot-composer-drawer__badge">
            <Badge counter={count} size="medium" variant="subtle" />
          </span>
          <Typography
            variant="small"
            as="span"
            mb={0}
            color="var(--colorsUtilityYin065)"
            className="sage-copilot-composer-drawer__label"
          >
            {displayLabel}
          </Typography>
        </div>
        <div
          className={`sage-copilot-composer-drawer__handle${
            isCollapsed ? " sage-copilot-composer-drawer__handle--hidden" : ""
          }`}
          aria-hidden
        />
      </div>

      <div
        className={`sage-copilot-composer-drawer__content-grid${
          isCollapsed ? " sage-copilot-composer-drawer__content-grid--collapsed" : ""
        }`}
      >
        <div
          className={`sage-copilot-composer-drawer__content${
            isCollapsed ? " sage-copilot-composer-drawer__content--collapsed" : ""
          }`}
          role="list"
          aria-label={displayLabel}
          aria-hidden={isCollapsed}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
