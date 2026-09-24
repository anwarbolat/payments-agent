import { useCallback, useMemo } from "react";
import {
  compactNavLabelWithShortcut,
  type ShortcutCommandId,
} from "../utils/keyboardShortcuts";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";
import { useNavigationPreferences } from "./useNavigationPreferences";

type CompactNavLabelOptions = {
  path?: string;
  navItem?: { id: string; path: string };
  commandId?: ShortcutCommandId;
};

/** Icons-only sidebar tooltips — append the user's shortcut in brackets when one exists. */
export function useCompactNavLabel(label: string, options?: CompactNavLabelOptions) {
  const formatCompactNavLabel = useCompactNavLabelFormatter();

  return useMemo(
    () => formatCompactNavLabel(label, options),
    [formatCompactNavLabel, label, options?.commandId, options?.navItem, options?.path],
  );
}

/** Stable formatter for lists that render many compact labels (e.g. nav panels). */
export function useCompactNavLabelFormatter() {
  const { navTabAppearance } = useNavigationPreferences();
  const { assignments } = useKeyboardShortcuts();
  const iconsOnly = navTabAppearance === "icons-only";

  return useCallback(
    (label: string, options?: CompactNavLabelOptions) =>
      compactNavLabelWithShortcut(label, {
        path: options?.path,
        navItem: options?.navItem,
        commandId: options?.commandId,
        iconsOnly,
        assignments,
      }),
    [assignments, iconsOnly],
  );
}
