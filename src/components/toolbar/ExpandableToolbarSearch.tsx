import { useCallback, useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";
import { createPortal } from "react-dom";
import { IconSearch } from "@tabler/icons-react";
import Search from "carbon-react/lib/components/search";
import ShellIcon from "../product-shell/ShellIcon";
import "./expandable-toolbar-search.css";

type ExpandableToolbarSearchProps = {
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
};

function ExpandableToolbarSearchField({
  value,
  onChange,
  ariaLabel,
}: ExpandableToolbarSearchProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const [iconSlot, setIconSlot] = useState<HTMLElement | null>(null);

  const syncIconSlot = useCallback(() => {
    const searchButton = fieldRef.current?.querySelector<HTMLElement>(".search-button");
    if (!searchButton) {
      setIconSlot(null);
      return;
    }

    let slot = searchButton.querySelector<HTMLElement>("[data-role='expandable-toolbar-search-icon']");
    if (!slot) {
      slot = document.createElement("span");
      slot.dataset.role = "expandable-toolbar-search-icon";
      slot.className = "expandable-toolbar-search__button-icon";
      searchButton.prepend(slot);
    }

    setIconSlot((current) => current === slot ? current : slot);
  }, []);

  useEffect(() => {
    syncIconSlot();
  }, [value, syncIconSlot]);

  return (
    <div ref={fieldRef} className="expandable-toolbar-search__field">
      <Search
        size="small"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        mb={0}
        maxWidth="100%"
      />
      {iconSlot
        ? createPortal(<ShellIcon icon={IconSearch} size={16} />, iconSlot)
        : null}
    </div>
  );
}

/**
 * Icon-first Carbon Search — clips to the Tabler icon when collapsed and
 * expands left while keeping the search button fixed beside sibling controls.
 */
export default function ExpandableToolbarSearch({
  value,
  onChange,
  ariaLabel = "Search",
}: ExpandableToolbarSearchProps) {
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const trimmedValue = value.trim();
  const isSearchExpanded = isSearchOpen || trimmedValue.length > 0;

  const handleSearchBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && searchContainerRef.current?.contains(nextTarget)) return;

    window.requestAnimationFrame(() => {
      const activeElement = document.activeElement;
      if (searchContainerRef.current?.contains(activeElement)) return;
      if (value.trim()) return;
      setIsSearchOpen(false);
    });
  };

  useEffect(() => {
    if (!isSearchOpen) return;

    searchContainerRef.current?.querySelector("input")?.focus();
  }, [isSearchOpen]);

  return (
    <div
      ref={searchContainerRef}
      className={[
        "expandable-toolbar-search",
        isSearchExpanded ? "expandable-toolbar-search--open" : "",
        trimmedValue ? "expandable-toolbar-search--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onBlur={handleSearchBlur}
      onPointerDown={() => {
        if (!isSearchExpanded) {
          setIsSearchOpen(true);
        }
      }}
    >
      <ExpandableToolbarSearchField
        value={value}
        onChange={onChange}
        ariaLabel={ariaLabel}
      />
    </div>
  );
}
