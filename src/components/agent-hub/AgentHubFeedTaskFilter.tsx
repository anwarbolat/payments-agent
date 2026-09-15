import { useId, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import { IconCheck, IconFilter2 } from "@tabler/icons-react";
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
  filterMenuAriaLabel?: string;
};

/**
 * PopoverContainer expects an HTMLButtonElement ref for focus + positioning.
 */
function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

/**
 * For you filter — multi-select checklist of accounting areas (Sales, VAT, …).
 * Native icon button (same footprint as feed-access ⋯); Carbon ButtonNext omits
 * tabIndex / aria-expanded which PopoverContainer needs.
 */
export function AgentHubFeedTaskFilter({
  options,
  selectedIds,
  onToggle,
  filterMenuAriaLabel = "Areas to show in For you",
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
        containerAriaLabel={filterMenuAriaLabel}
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
          <button
            type="button"
            className="agent-hub-feed-task-filter__button"
            ref={(node) => assignPopoverButtonRef(node, ref)}
            tabIndex={tabIndex}
            onClick={onClick}
            id={id}
            data-element={dataElement}
            aria-label={ariaLabel}
            aria-expanded={ariaExpanded}
            aria-haspopup={ariaHasPopup}
          >
            <ShellIcon icon={IconFilter2} size={16} />
          </button>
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
