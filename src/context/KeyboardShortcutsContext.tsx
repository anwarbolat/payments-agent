import { createContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type ShortcutAssignments,
  type ShortcutChord,
  type ShortcutCommandId,
  loadShortcutAssignments,
  saveShortcutAssignments,
} from "../utils/keyboardShortcuts";

type KeyboardShortcutsContextValue = {
  assignments: ShortcutAssignments;
  setShortcut: (commandId: ShortcutCommandId, shortcut: ShortcutChord | null) => void;
  resetShortcut: (commandId: ShortcutCommandId) => void;
  restoreDefaults: () => void;
};

export const KeyboardShortcutsContext = createContext<KeyboardShortcutsContextValue | null>(null);

export function KeyboardShortcutsProvider({ children }: { children: ReactNode }) {
  const [assignments, setAssignments] = useState<ShortcutAssignments>(loadShortcutAssignments);

  useEffect(() => {
    saveShortcutAssignments(assignments);
  }, [assignments]);

  const value = useMemo<KeyboardShortcutsContextValue>(
    () => ({
      assignments,
      setShortcut: (commandId, shortcut) => setAssignments((current) => ({ ...current, [commandId]: shortcut })),
      resetShortcut: (commandId) => setAssignments((current) => {
        const next = { ...current };
        delete next[commandId];
        return next;
      }),
      restoreDefaults: () => setAssignments({}),
    }),
    [assignments],
  );

  return <KeyboardShortcutsContext.Provider value={value}>{children}</KeyboardShortcutsContext.Provider>;
}
