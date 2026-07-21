import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { IconSearch } from "@tabler/icons-react";
import Loader from "carbon-react/lib/components/loader";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import usePreferredColorScheme from "../../hooks/usePreferredColorScheme";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "../product-shell/ShellIcon";
import UniversalSearchPanel from "./UniversalSearchPanel";
import useUniversalSearch from "./useUniversalSearch";
import type { UniversalSearchResult } from "../../data/universalSearchData";
import "./universal-search.css";

function isModK(event: KeyboardEvent) {
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
}

function isBusinessFeedPath(pathname: string) {
  return (
    pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy
  );
}

type PanelRect = {
  top: number;
  left: number;
  width: number;
};

/**
 * Universal search. The header field is a live combobox: typing filters an
 * index of chats, customers, invoices, transactions, suppliers and pages, and
 * matches drop down in a panel anchored directly beneath the input.
 *
 * The panel is portaled to document.body so it can sit above every shell layer
 * (sidebar, canvas, overlays) and match the search field’s exact width.
 */
export default function UniversalSearch() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const colorScheme = usePreferredColorScheme();
  const { openExistingChat } = useAskSageCopilot();
  const { query, setQuery, loading, groups, suggestions, isEmpty, flatResults } =
    useUniversalSearch(true);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [panelRect, setPanelRect] = useState<PanelRect | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const shortcutLabel =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.userAgent)
      ? "⌘K"
      : "Ctrl K";

  const hasQuery = query.trim().length > 0;
  const navResults = useMemo(
    () => (hasQuery ? flatResults : suggestions),
    [hasQuery, flatResults, suggestions],
  );

  const close = useCallback(() => setOpen(false), []);

  const updatePanelRect = useCallback(() => {
    const control = controlRef.current;
    if (!control) return;
    const rect = control.getBoundingClientRect();
    setPanelRect({
      top: rect.bottom,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  // Keep the dropdown glued to the search field (resize, scroll, layout shifts).
  useLayoutEffect(() => {
    if (!open) {
      setPanelRect(null);
      return;
    }

    updatePanelRect();
    window.addEventListener("resize", updatePanelRect);
    window.addEventListener("scroll", updatePanelRect, true);

    return () => {
      window.removeEventListener("resize", updatePanelRect);
      window.removeEventListener("scroll", updatePanelRect, true);
    };
  }, [open, updatePanelRect]);

  // ⌘K / Ctrl K focuses the header field and opens the panel.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isModK(event)) return;
      event.preventDefault();
      setOpen(true);
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close when clicking outside the search field and its portaled panel.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, navResults.length]);

  const handleSelect = useCallback(
    (result: UniversalSearchResult) => {
      setOpen(false);
      setQuery("");

      // Existing Copilot chats hop into chat + canvas (seeded when available).
      if (result.type === "chat" && result.chatHistoryId) {
        openExistingChat(result.chatHistoryId);
        if (!isBusinessFeedPath(pathname)) {
          navigate(PRODUCT_SHELL_ROUTES.businessFeed);
        }
        return;
      }

      navigate(result.path);
    },
    [navigate, openExistingChat, pathname, setQuery],
  );

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!open) {
      if (event.key === "ArrowDown") setOpen(true);
      return;
    }
    if (!navResults.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % navResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + navResults.length) % navResults.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const result = navResults[activeIndex];
      if (result) handleSelect(result);
    }
  };

  const optionId = (index: number) => `${listboxId}-opt-${index}`;

  return (
    <div className="universal-search" ref={wrapRef}>
      <div
        ref={controlRef}
        className="product-shell-header__search universal-search__control"
      >
        <ShellIcon icon={IconSearch} className="product-shell-header__search-icon" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={open && navResults.length ? optionId(activeIndex) : undefined}
          className="product-shell-header__search-input"
          placeholder="Search or jump to…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {loading ? (
          <Loader size="small" />
        ) : (
          <span className="product-shell-header__kbd">{shortcutLabel}</span>
        )}
      </div>

      {open && panelRect
        ? createPortal(
            <UniversalSearchPanel
              panelRef={panelRef}
              listboxId={listboxId}
              query={query}
              hasQuery={hasQuery}
              loading={loading}
              isEmpty={isEmpty}
              groups={groups}
              suggestions={suggestions}
              activeIndex={activeIndex}
              optionId={optionId}
              onSelect={handleSelect}
              onHover={setActiveIndex}
              onClose={close}
              dataTheme={colorScheme}
              style={{
                top: panelRect.top,
                left: panelRect.left,
                width: panelRect.width,
              }}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
