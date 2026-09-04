import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { IconSearchOff } from "@tabler/icons-react";
import Loader from "carbon-react/lib/components/loader";
import ShellIcon from "../product-shell/ShellIcon";
import UniversalSearchResultRow from "./UniversalSearchResultRow";
import type {
  UniversalSearchGroup,
  UniversalSearchResult,
} from "../../data/universalSearchData";

type UniversalSearchPanelProps = {
  panelRef: RefObject<HTMLDivElement>;
  listboxId: string;
  query: string;
  hasQuery: boolean;
  loading: boolean;
  isEmpty: boolean;
  groups: UniversalSearchGroup[];
  suggestions: UniversalSearchResult[];
  activeIndex: number;
  optionId: (index: number) => string;
  onSelect: (result: UniversalSearchResult) => void;
  onHover: (index: number) => void;
  onClose: () => void;
  dataTheme: "light" | "dark";
  /** Viewport coordinates matching the header search field. */
  style: CSSProperties;
};

/**
 * The dropdown that hangs beneath the header search field. Purely presentational
 * — all state and keyboard handling live in the parent UniversalSearch input.
 * Portaled to document.body so it can sit above every shell layer.
 */
export default function UniversalSearchPanel({
  panelRef,
  listboxId,
  query,
  hasQuery,
  loading,
  isEmpty,
  groups,
  suggestions,
  activeIndex,
  optionId,
  onSelect,
  onHover,
  dataTheme,
  style,
}: UniversalSearchPanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activeEl = bodyRef.current?.querySelector('[aria-selected="true"]');
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const showLoading = hasQuery && loading && groups.length === 0;
  let runningIndex = -1;

  const renderRows = (results: UniversalSearchResult[]) =>
    results.map((result) => {
      runningIndex += 1;
      const index = runningIndex;
      return (
        <UniversalSearchResultRow
          key={result.id}
          id={optionId(index)}
          result={result}
          query={query}
          active={index === activeIndex}
          onSelect={onSelect}
          onHover={() => onHover(index)}
        />
      );
    });

  return (
    <div
      ref={panelRef}
      className="universal-search__panel"
      role="presentation"
      data-theme={dataTheme}
      style={style}
    >
      <div className="universal-search__body" ref={bodyRef}>
        {isEmpty ? (
          <div className="universal-search__state">
            <ShellIcon icon={IconSearchOff} size={28} />
            <p className="universal-search__state-title">No results for “{query.trim()}”</p>
            <p className="universal-search__state-body">
              Try a page, customer, invoice, or Copilot conversation.
            </p>
          </div>
        ) : showLoading ? (
          <div className="universal-search__state">
            <Loader size="small" />
            <p className="universal-search__state-body">Searching…</p>
          </div>
        ) : (
          <div id={listboxId} role="listbox" aria-label="Search results">
            {!hasQuery ? (
              <section className="universal-search__group">
                <p className="universal-search__group-label">Recent</p>
                <ul className="universal-search__group-list">{renderRows(suggestions)}</ul>
              </section>
            ) : (
              groups.map((group) => (
                <section key={group.type} className="universal-search__group">
                  <p className="universal-search__group-label">{group.label}</p>
                  <ul className="universal-search__group-list">{renderRows(group.results)}</ul>
                </section>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
