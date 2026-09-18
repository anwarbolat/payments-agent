import { useEffect, useMemo, useRef, useState } from "react";
import {
  getUniversalSearchConfig,
  searchUniversalIndex,
  type UniversalSearchConfig,
  type UniversalSearchGroup,
  type UniversalSearchResult,
} from "../../data/universalSearchData";

/**
 * PROTOTYPE: fake network latency so loading + empty states are visible.
 * Replace with a real search endpoint call.
 */
const SEARCH_LATENCY_MS = 260;
const DEBOUNCE_MS = 140;

type UseUniversalSearch = {
  query: string;
  setQuery: (value: string) => void;
  loading: boolean;
  /** Grouped matches for the current query (empty while the field is blank). */
  groups: UniversalSearchGroup[];
  /** Curated suggestions shown before the user types. */
  suggestions: UniversalSearchResult[];
  /** True once a debounced search has run and returned nothing. */
  isEmpty: boolean;
  /** Flat, in-display-order list — used for arrow-key navigation. */
  flatResults: UniversalSearchResult[];
};

/**
 * Owns the query, debounced + simulated async search, and the flattened list
 * the dialog uses for keyboard navigation. Resets whenever `active` goes false
 * (i.e. the palette closes) so it always reopens clean.
 *
 * `extraResults` is for live Copilot conversations created this session so
 * they appear alongside the static pages / data / history index.
 */
export default function useUniversalSearch(
  active: boolean,
  extraResults: UniversalSearchResult[] = [],
  searchConfig: UniversalSearchConfig = getUniversalSearchConfig(),
): UseUniversalSearch {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [groups, setGroups] = useState<UniversalSearchGroup[]>([]);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      setQuery("");
      setGroups([]);
      setLoading(false);
    }
  }, [active]);

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setGroups([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = window.setTimeout(() => {
      setGroups(searchUniversalIndex(query, extraResults, searchConfig.index));
      setLoading(false);
    }, DEBOUNCE_MS + SEARCH_LATENCY_MS);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [extraResults, query, searchConfig.index]);

  const flatResults = useMemo(
    () => groups.flatMap((group) => group.results),
    [groups],
  );

  const hasQuery = query.trim().length > 0;
  const isEmpty = hasQuery && !loading && flatResults.length === 0;

  return {
    query,
    setQuery,
    loading,
    groups,
    suggestions: searchConfig.suggestions,
    isEmpty,
    flatResults,
  };
}
