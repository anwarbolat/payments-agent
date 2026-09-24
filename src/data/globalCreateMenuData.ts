import type { ShortcutChord } from "../utils/keyboardShortcuts";

export type GlobalCreateActionId =
  | "create-invoice"
  | "create-customer"
  | "create-manual-journal"
  | "create-money-out"
  | "create-money-in"
  | "create-task";

export type GlobalCreateMenuItem = {
  id: GlobalCreateActionId;
  label: string;
  shortcut: ShortcutChord;
};

/** Global create menu — labels match product surfaces; shortcuts reserved for future wiring. */
export const GLOBAL_CREATE_MENU_ITEMS: GlobalCreateMenuItem[] = [
  { id: "create-invoice", label: "Invoice", shortcut: { key: "I", modifiers: ["mod", "alt"] } },
  { id: "create-customer", label: "Customer", shortcut: { key: "C", modifiers: ["mod", "alt"] } },
  {
    id: "create-manual-journal",
    label: "Journal",
    shortcut: { key: "J", modifiers: ["mod", "alt"] },
  },
  {
    id: "create-money-out",
    label: "New money out",
    shortcut: { key: "S", modifiers: ["mod", "alt"] },
  },
  {
    id: "create-money-in",
    label: "New money in",
    shortcut: { key: "R", modifiers: ["mod", "alt"] },
  },
  {
    id: "create-task",
    label: "New task",
    shortcut: { key: "D", modifiers: ["mod", "alt"] },
  },
];

export function findGlobalCreateMenuItemByChord(chord: ShortcutChord) {
  return GLOBAL_CREATE_MENU_ITEMS.find(
    (item) =>
      item.shortcut.key === chord.key &&
      item.shortcut.modifiers.length === chord.modifiers.length &&
      item.shortcut.modifiers.every((modifier) => chord.modifiers.includes(modifier)),
  );
}
