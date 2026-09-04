import { useId, useState, type MutableRefObject, type RefObject } from "react";
import { IconFilter2 } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../product-shell/ShellIcon";
import {
  ACTIVITY_TIME_FILTER_OPTIONS,
  type ActivityTimeFilterId,
} from "../../data/activityPageData";
import {
  cloneActivityListFilters,
  countActiveActivityListFilters,
  createEmptyActivityListFilters,
  type ActivityListFilters,
} from "../../utils/activityListFilters";

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

type ActivityFilterPanelProps = {
  filters: ActivityListFilters;
  onFiltersChange: (filters: ActivityListFilters) => void;
};

export default function ActivityFilterPanel({
  filters,
  onFiltersChange,
}: ActivityFilterPanelProps) {
  const headingId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<ActivityListFilters>(() => cloneActivityListFilters(filters));
  const activeCount = countActiveActivityListFilters(filters);

  const resetAndClose = () => {
    setDraft(cloneActivityListFilters(filters));
    setIsOpen(false);
  };

  return (
    <div
      className={[
        "invoice-toolbar__filter",
        isOpen ? "invoice-toolbar__filter--open" : "",
        activeCount > 0 ? "invoice-toolbar__filter--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <PopoverContainer
        position="left"
        open={isOpen}
        onOpen={() => {
          setDraft(cloneActivityListFilters(filters));
          setIsOpen(true);
        }}
        onClose={resetAndClose}
        openButtonAriaLabel={
          activeCount > 0
            ? `Filter activity, ${activeCount} filter groups applied`
            : "Filter activity"
        }
        containerAriaLabel="Activity filters"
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
            className="invoice-toolbar__icon-button"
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
        renderCloseComponent={() => <span className="invoice-toolbar__filter-close-slot" />}
      >
        <div className="invoice-toolbar__filter-panel" role="dialog" aria-labelledby={headingId}>
          <header className="invoice-toolbar__filter-header">
            <Typography id={headingId} variant="strong" as="h3" mb={0}>
              Filter
            </Typography>
          </header>

          <div className="invoice-toolbar__filter-content">
            <section className="invoice-toolbar__filter-section">
              <p className="invoice-toolbar__filter-label">Time period</p>
              <div className="invoice-toolbar__filter-checks">
                {ACTIVITY_TIME_FILTER_OPTIONS.map((option) => (
                  <label key={option.id} className="invoice-toolbar__filter-radio">
                    <input
                      type="radio"
                      name="activity-time-period"
                      checked={draft.timePeriod === option.id}
                      onChange={() =>
                        setDraft((previous) => ({
                          ...previous,
                          timePeriod: option.id as ActivityTimeFilterId,
                        }))
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <footer className="invoice-toolbar__filter-footer">
            <ButtonNext
              variantType="tertiary"
              size="small"
              onClick={() => {
                const cleared = createEmptyActivityListFilters();
                setDraft(cleared);
                onFiltersChange(cleared);
                setIsOpen(false);
              }}
            >
              Clear
            </ButtonNext>
            <div className="invoice-toolbar__filter-actions">
              <ButtonNext variantType="secondary" size="small" onClick={resetAndClose}>
                Cancel
              </ButtonNext>
              <ButtonNext
                variantType="primary"
                size="small"
                onClick={() => {
                  onFiltersChange(cloneActivityListFilters(draft));
                  setIsOpen(false);
                }}
              >
                Apply
              </ButtonNext>
            </div>
          </footer>
        </div>
      </PopoverContainer>
    </div>
  );
}
