import ShellIcon from "../product-shell/ShellIcon";
import {
  UNIVERSAL_SEARCH_GROUPS,
  type UniversalSearchResult,
} from "../../data/universalSearchData";

type UniversalSearchResultRowProps = {
  result: UniversalSearchResult;
  active: boolean;
  /** Highlights the substring that matched the query. */
  query: string;
  onSelect: (result: UniversalSearchResult) => void;
  /** Keeps the active row in sync when the pointer moves over a row. */
  onHover: () => void;
  id: string;
};

/** Wrap the matched part of the title so it reads like a real search result. */
function renderHighlighted(text: string, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return text;
  const index = text.toLowerCase().indexOf(needle);
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <mark className="universal-search__mark">{text.slice(index, index + needle.length)}</mark>
      {text.slice(index + needle.length)}
    </>
  );
}

export default function UniversalSearchResultRow({
  result,
  active,
  query,
  onSelect,
  onHover,
  id,
}: UniversalSearchResultRowProps) {
  const icon = UNIVERSAL_SEARCH_GROUPS[result.type].icon;

  return (
    <li role="presentation">
      <button
        type="button"
        role="option"
        id={id}
        aria-selected={active}
        className={`universal-search__result${active ? " universal-search__result--active" : ""}`}
        onClick={() => onSelect(result)}
        onMouseMove={onHover}
      >
        <span className="universal-search__result-icon">
          <ShellIcon icon={icon} size={18} />
        </span>
        <span className="universal-search__result-text">
          <span className="universal-search__result-title">
            {renderHighlighted(result.title, query)}
          </span>
          <span className="universal-search__result-subtitle">{result.subtitle}</span>
        </span>
        {result.meta ? <span className="universal-search__result-meta">{result.meta}</span> : null}
      </button>
    </li>
  );
}
