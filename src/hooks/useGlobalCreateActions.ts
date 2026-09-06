import { useCallback } from "react";
import type { GlobalCreateActionId } from "../data/globalCreateMenuData";

/** PROTOTYPE: global create entries are menu-only until wired to real flows. */
export function useGlobalCreateActions() {
  const runCreateAction = useCallback((_actionId: GlobalCreateActionId) => {
    // Intentionally no navigation or Copilot launch from the header create menu yet.
  }, []);

  return { runCreateAction };
}
