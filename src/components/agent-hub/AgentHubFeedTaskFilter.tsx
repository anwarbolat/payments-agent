import { useId, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import { IconCheck, IconFilter2 } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../product-shell/ShellIcon";

export type AgentHubFeedTaskFilterOption = {
  id: string;
  label: string;
};

type AgentHubFeedTaskFilterProps = {
  options: readonly AgentHubFeedTaskFilterOption[];
  /** Ids currently shown in For you — think of these like layers toggled on in Figma */
  selectedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
};

/**
 * PopoverContainer expects an HTMLButtonElement ref for focus + positioning.
 * ButtonNext’s ref is a handle, so we point the popover at the real DOM button.
 */
function assignPopoverButtonRef(
  wrapper: HTMLSpanElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  const button = wrapper?.querySelector("button") ?? null;
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

/**
 * For you filter — multi-select checklist of accounting areas (Sales, VAT, …).
 * Trigger is Carbon’s subtle icon button, right-aligned with the feed-access ⋯ above.
 */
export function AgentHubFeedTaskFilter({
  options,
  selectedIds,
  onToggle,
}: AgentHubFeedTaskFilterProps) {
  const headingId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const selectedCount = options.filter((option) => selectedIds.has(option.id)).length;
  const isFiltered = selectedCount < options.length;

  if (options.length === 0) return null;

  return (
    <div
      className={[
        "agent-hub-feed-task-filter",
        isOpen ? "agent-hub-feed-task-filter--open" : "",
        isFiltered ? "agent-hub-feed-task-filter--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <PopoverContainer
        position="left"
        open={isOpen}
        onOpen={() => setIsOpen(true)}
        onClose={() => setIsOpen(false)}
        openButtonAriaLabel={
          isFiltered
            ? `Filter areas, ${selectedCount} of ${options.length} shown`
            : "Filter areas"
        }
        containerAriaLabel="Areas to show in For you"
        p={0}
        borderRadius="borderRadius200"
        renderOpenComponent={({
          tabIndex,
          onClick,
          ref,
          "aria-label": ariaLabel,
          "aria-expanded": ariaExpanded,
          "aria-haspopup": ariaHasPopup,
          "data-element": dataElement,
          id,
        }) => (
          <span
            className="agent-hub-feed-task-filter__trigger"
            ref={(node) => assignPopoverButtonRef(node, ref)}
          >
            <ButtonNext
              className="agent-hub-feed-task-filter__button"
              variant="default"
              variantType="subtle"
              size="small"
              tabIndex={tabIndex}
              onClick={onClick}
              id={id}
              data-element={dataElement}
              aria-label={ariaLabel}
              aria-expanded={ariaExpanded}
              aria-haspopup={ariaHasPopup}
            >
              <ShellIcon icon={IconFilter2} size={16} />
            </ButtonNext>
          </span>
        )}
        renderCloseComponent={() => <span className="agent-hub-feed-task-filter__close-slot" />}
      >
        <div className="agent-hub-feed-task-filter__panel">
          <Typography
            id={headingId}
            className="agent-hub-feed-task-filter__heading"
            variant="strong"
            as="h3"
            mb={0}
          >
            Show these areas
          </Typography>
          <ul
            className="agent-hub-feed-task-filter__list"
            role="group"
            aria-labelledby={headingId}
          >
            {options.map((option) => {
              const isSelected = selectedIds.has(option.id);
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    className={[
                      "agent-hub-feed-task-filter__option",
                      isSelected ? "agent-hub-feed-task-filter__option--selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-pressed={isSelected}
                    onClick={() => onToggle(option.id)}
                  >
                    <span
                      className="agent-hub-feed-task-filter__check"
                      aria-hidden={!isSelected}
                    >
                      {isSelected ? <ShellIcon icon={IconCheck} size={16} /> : null}
                    </span>
                    <span className="agent-hub-feed-task-filter__label">{option.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </PopoverContainer>
    </div>
  );
}
