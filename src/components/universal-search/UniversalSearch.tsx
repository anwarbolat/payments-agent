import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { IconSearch } from "@tabler/icons-react";
import Loader from "carbon-react/lib/components/loader";
import usePreferredColorScheme from "../../hooks/usePreferredColorScheme";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "../product-shell/ShellIcon";
import UniversalSearchPanel from "./UniversalSearchPanel";
import useUniversalSearch from "./useUniversalSearch";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { SHORTCUT_COMMANDS, formatShortcut, getShortcut } from "../../utils/keyboardShortcuts";
import {
  conversationFromTask,
  type UniversalSearchResult,
} from "../../data/universalSearchData";
import "./universal-search.css";

type PanelRect = {
  top: number;
  left: number;
  width: number;
};

/**
 * Universal search. The header field is a live combobox: typing filters pages,
 * business data, and Copilot conversations, and matches drop down in a panel
 * anchored directly beneath the input.
 *
 * The panel is portaled to document.body so it can sit above every shell layer
 * (sidebar, canvas, overlays) and match the search field’s exact width.
 */
export default function UniversalSearch() {
  const navigate = useNavigate();
  const colorScheme = usePreferredColorScheme();
  const { openExistingChat, startAgentHubTask, taskSections } = useAskSageCopilot();
  const { assignments } = useKeyboardShortcuts();
  const liveConversations = useMemo(
    () => taskSections.flatMap((section) => section.tasks.map(conversationFromTask)),
    [taskSections],
  );
  const { query, setQuery, loading, groups, suggestions, isEmpty, flatResults } =
    useUniversalSearch(true, liveConversations);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [panelRect, setPanelRect] = useState<PanelRect | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const shortcutLabel = formatShortcut(
    getShortcut(SHORTCUT_COMMANDS.find((command) => command.id === "open-search")!, assignments),
  );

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

  // The shared shortcut handler dispatches this event for the user-configured search shortcut.
  useEffect(() => {
    const onFocusSearch = () => {
      setOpen(true);
      inputRef.current?.focus();
    };
    window.addEventListener("sage:focus-universal-search", onFocusSearch);
    return () => window.removeEventListener("sage:focus-universal-search", onFocusSearch);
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

      // Copilot conversations open over the current page — the shared workspace
      // overlays any product route, so search works from invoices, bank, etc.
      if (result.type === "chat") {
        if (result.agentHubTaskId) {
          const task = taskSections
            .flatMap((section) => section.tasks)
            .find((item) => item.id === result.agentHubTaskId);
          if (task) {
            startAgentHubTask(task);
            return;
          }
        }
        if (result.chatHistoryId) {
          openExistingChat(result.chatHistoryId);
          return;
        }
      }

      navigate(result.path);
    },
    [navigate, openExistingChat, setQuery, startAgentHubTask, taskSections],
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
