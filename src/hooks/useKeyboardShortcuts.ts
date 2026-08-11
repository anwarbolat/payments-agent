import { useContext } from "react";
import { KeyboardShortcutsContext } from "../context/KeyboardShortcutsContext";

export function useKeyboardShortcuts() {
  const context = useContext(KeyboardShortcutsContext);
  if (!context) throw new Error("useKeyboardShortcuts must be used within KeyboardShortcutsProvider");
  return context;
}
