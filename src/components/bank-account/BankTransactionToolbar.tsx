import { useId, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import { IconCheck, IconFilter2 } from "@tabler/icons-react";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Search from "carbon-react/lib/components/search";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../product-shell/ShellIcon";

export type BankTransactionDirectionFilter = "all" | "in" | "out";

export type BankTransactionToolbarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  directionFilter: BankTransactionDirectionFilter;
  onDirectionChange: (value: BankTransactionDirectionFilter) => void;
  categoryOptions: readonly string[];
  /** Categories currently included. Empty set means “show none”. */
  selectedCategories: ReadonlySet<string>;
  onToggleCategory: (category: string) => void;
};

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

const DIRECTION_OPTIONS: {
  id: BankTransactionDirectionFilter;
  label: string;
}[] = [
  { id: "all", label: "All amounts" },
  { id: "in", label: "Money in" },
  { id: "out", label: "Money out" },
];

/**
 * Search + filter controls for the bank transaction table.
 * Lives in the tabs toolbar (top right) and drives table filtering.
 */
export default function BankTransactionToolbar({
  searchQuery,
  onSearchChange,
  directionFilter,
  onDirectionChange,
  categoryOptions,
  selectedCategories,
  onToggleCategory,
}: BankTransactionToolbarProps) {
  const headingId = useId();
  const directionHeadingId = useId();
  const categoryHeadingId = useId();
  const [isOpen, setIsOpen] = useState(false);

  const allCategoriesSelected = categoryOptions.length > 0
    && categoryOptions.every((category) => selectedCategories.has(category));
  const isFiltered = directionFilter !== "all" || !allCategoriesSelected;

  return (
    <div className="bank-transactions-toolbar" role="search">
      <Search
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Search transactions"
        mb={0}
        maxWidth="14rem"
      />

      <div
        className={[
          "bank-transactions-toolbar__filter",
          isOpen ? "bank-transactions-toolbar__filter--open" : "",
          isFiltered ? "bank-transactions-toolbar__filter--active" : "",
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
            isFiltered ? "Filter transactions (filters applied)" : "Filter transactions"
          }
          containerAriaLabel="Transaction filters"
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
              className="bank-transactions-toolbar__filter-button"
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
          renderCloseComponent={() => (
            <span className="bank-transactions-toolbar__filter-close-slot" />
          )}
        >
          <div className="bank-transactions-toolbar__filter-panel">
            <Typography
              id={headingId}
              className="bank-transactions-toolbar__filter-heading"
              variant="strong"
              as="h3"
              mb={0}
            >
              Filter transactions
            </Typography>

            <div role="group" aria-labelledby={directionHeadingId}>
              <p
                id={directionHeadingId}
                className="bank-transactions-toolbar__filter-subheading"
              >
                Direction
              </p>
              <ul className="bank-transactions-toolbar__filter-list">
                {DIRECTION_OPTIONS.map((option) => {
                  const isSelected = directionFilter === option.id;
                  return (
                    <li key={option.id}>
                      <button
                        type="button"
                        className={[
                          "bank-transactions-toolbar__filter-option",
                          isSelected
                            ? "bank-transactions-toolbar__filter-option--selected"
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        aria-pressed={isSelected}
                        onClick={() => onDirectionChange(option.id)}
                      >
                        <span className="bank-transactions-toolbar__filter-check" aria-hidden="true">
                          {isSelected ? <ShellIcon icon={IconCheck} size={14} /> : null}
                        </span>
                        <span className="bank-transactions-toolbar__filter-label">
                          {option.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {categoryOptions.length ? (
              <div role="group" aria-labelledby={categoryHeadingId}>
                <p
                  id={categoryHeadingId}
                  className="bank-transactions-toolbar__filter-subheading"
                >
                  Category
                </p>
                <ul className="bank-transactions-toolbar__filter-list">
                  {categoryOptions.map((category) => {
                    const isSelected = selectedCategories.has(category);
                    return (
                      <li key={category}>
                        <button
                          type="button"
                          className={[
                            "bank-transactions-toolbar__filter-option",
                            isSelected
                              ? "bank-transactions-toolbar__filter-option--selected"
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          aria-pressed={isSelected}
                          onClick={() => onToggleCategory(category)}
                        >
                          <span
                            className="bank-transactions-toolbar__filter-check"
                            aria-hidden="true"
                          >
                            {isSelected ? <ShellIcon icon={IconCheck} size={14} /> : null}
                          </span>
                          <span className="bank-transactions-toolbar__filter-label">
                            {category}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        </PopoverContainer>
      </div>
    </div>
  );
}
