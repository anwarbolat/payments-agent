import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { IconSearch } from "@tabler/icons-react";
import Search from "carbon-react/lib/components/search";
import type { SearchHandle } from "carbon-react/lib/components/search/search.component";
import ShellIcon from "../product-shell/ShellIcon";
import "./expandable-toolbar-search.css";

type ExpandableToolbarSearchProps = {
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  expandDirection?: "left" | "right";
};

/**
 * Icon-first Carbon Search — clips to the Tabler icon when collapsed and
 * expands left while keeping the search button fixed beside sibling controls.
 */
export default function ExpandableToolbarSearch({
  value,
  onChange,
  ariaLabel = "Search",
  expandDirection = "left",
}: ExpandableToolbarSearchProps) {
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<SearchHandle>(null);
  const [iconSlot, setIconSlot] = useState<HTMLElement | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const trimmedValue = value.trim();
  const isSearchExpanded = isSearchOpen || trimmedValue.length > 0;

  const openSearch = useCallback(() => {
    setIsSearchOpen(true);
  }, []);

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

    setIconSlot((current) => (current === slot ? current : slot));
  }, []);

  useLayoutEffect(() => {
    syncIconSlot();
  }, [value, syncIconSlot]);

  useEffect(() => {
    if (!isSearchOpen) return;
    searchRef.current?.focus();
  }, [isSearchOpen]);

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

  const handleOpenFromField = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (isSearchExpanded) return;
      const target = event.target;
      if (!(target instanceof Node) || !fieldRef.current?.contains(target)) return;
      openSearch();
    },
    [isSearchExpanded, openSearch],
  );

  return (
    <div
      ref={searchContainerRef}
      className={[
        "expandable-toolbar-search",
        `expandable-toolbar-search--${expandDirection}`,
        isSearchExpanded ? "expandable-toolbar-search--open" : "",
        trimmedValue ? "expandable-toolbar-search--active" : "",
        iconSlot ? "expandable-toolbar-search--has-custom-icon" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onBlur={handleSearchBlur}
      onPointerDownCapture={handleOpenFromField}
    >
      <div ref={fieldRef} className="expandable-toolbar-search__field">
        <Search
          ref={searchRef}
          size="small"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onClick={openSearch}
          onFocus={openSearch}
          aria-label={ariaLabel}
          mb={0}
          maxWidth="100%"
        />
        {iconSlot
          ? createPortal(<ShellIcon icon={IconSearch} size={16} />, iconSlot)
          : null}
      </div>
    </div>
  );
}
