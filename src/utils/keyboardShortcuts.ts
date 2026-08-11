// PROTOTYPE: localStorage preferences — replace with account-backed settings.

export type ShortcutModifier = "mod" | "alt" | "shift";

export type ShortcutChord = {
  key: string;
  modifiers: ShortcutModifier[];
};

export type ShortcutCommandId =
  | "open-search"
  | "open-copilot"
  | "open-shortcuts"
  | "go-home"
  | "go-invoices"
  | "go-bills"
  | "go-bank"
  | "go-vat"
  | "go-reports"
  | "go-settings";

export type ShortcutCommand = {
  id: ShortcutCommandId;
  label: string;
  description: string;
  group: "General" | "Navigate" | "Sage Copilot";
  defaultShortcut: ShortcutChord | null;
};

export const SHORTCUT_COMMANDS: ShortcutCommand[] = [
  {
    id: "open-search",
    label: "Search or jump to",
    description: "Find customers, transactions, invoices, chats and pages.",
    group: "General",
    defaultShortcut: { key: "K", modifiers: ["mod"] },
  },
  {
    id: "open-shortcuts",
    label: "Keyboard shortcuts",
    description: "Open this settings page from anywhere in the app.",
    group: "General",
    defaultShortcut: { key: "/", modifiers: ["mod"] },
  },
  {
    id: "go-settings",
    label: "Settings",
    description: "Open your personal settings.",
    group: "General",
    defaultShortcut: null,
  },
  {
    id: "go-home",
    label: "Business feed",
    description: "Open your business feed.",
    group: "Navigate",
    defaultShortcut: null,
  },
  { id: "go-invoices", label: "Invoices", description: "Open your sales invoices.", group: "Navigate", defaultShortcut: null },
  { id: "go-bills", label: "Bills", description: "Open bills to pay.", group: "Navigate", defaultShortcut: null },
  { id: "go-bank", label: "Bank accounts", description: "Open your bank accounts.", group: "Navigate", defaultShortcut: null },
  { id: "go-vat", label: "VAT", description: "Open VAT returns and activity.", group: "Navigate", defaultShortcut: null },
  { id: "go-reports", label: "Reports", description: "Open financial reports.", group: "Navigate", defaultShortcut: null },
  {
    id: "open-copilot",
    label: "Open Ask Copilot",
    description: "Open a blank Copilot chat from anywhere in the app.",
    group: "Sage Copilot",
    defaultShortcut: { key: "A", modifiers: ["mod", "shift"] },
  },
];

export type ShortcutAssignments = Partial<Record<ShortcutCommandId, ShortcutChord | null>>;

const STORAGE_KEY = "sage-keyboard-shortcuts-v1";

function isChord(value: unknown): value is ShortcutChord {
  if (!value || typeof value !== "object") return false;
  const candidate = value as ShortcutChord;
  return (
    typeof candidate.key === "string" &&
    Array.isArray(candidate.modifiers) &&
    candidate.modifiers.every((modifier) => modifier === "mod" || modifier === "alt" || modifier === "shift")
  );
}

export function loadShortcutAssignments(): ShortcutAssignments {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([id, chord]) =>
        SHORTCUT_COMMANDS.some((command) => command.id === id) && (chord === null || isChord(chord)),
      ),
    ) as ShortcutAssignments;
  } catch {
    return {};
  }
}

export function saveShortcutAssignments(assignments: ShortcutAssignments) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
}

export function getShortcut(
  command: ShortcutCommand,
  assignments: ShortcutAssignments,
): ShortcutChord | null {
  const assignment = assignments[command.id];
  return assignment === undefined ? command.defaultShortcut : assignment;
}

export function platformIsApple() {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.userAgent);
}

export function formatShortcut(chord: ShortcutChord | null, apple = platformIsApple()) {
  if (!chord) return "Unassigned";
  const modifierLabels = chord.modifiers.map((modifier) => {
    if (modifier === "mod") return apple ? "⌘" : "Ctrl";
    if (modifier === "alt") return apple ? "⌥" : "Alt";
    return apple ? "⇧" : "Shift";
  });
  return apple ? `${modifierLabels.join("")}${chord.key.toUpperCase()}` : [...modifierLabels, chord.key.toUpperCase()].join(" ");
}

export function chordFromEvent(event: KeyboardEvent): ShortcutChord | null {
  const key = event.key.length === 1 ? event.key.toUpperCase() : event.key;
  const modifiers: ShortcutModifier[] = [];
  if (event.metaKey || event.ctrlKey) modifiers.push("mod");
  if (event.altKey) modifiers.push("alt");
  if (event.shiftKey) modifiers.push("shift");
  if (!modifiers.includes("mod") && !modifiers.includes("alt")) return null;
  if (["Meta", "Control", "Alt", "Shift", "Tab", "Enter", "Escape", "Backspace", "Delete", " "].includes(key)) return null;
  return { key, modifiers };
}

export function chordsMatch(left: ShortcutChord | null, right: ShortcutChord | null) {
  return Boolean(left && right && left.key === right.key && left.modifiers.length === right.modifiers.length && left.modifiers.every((item) => right.modifiers.includes(item)));
}

export function reservedShortcutMessage(chord: ShortcutChord) {
  const signature = `${chord.modifiers.slice().sort().join("+")}+${chord.key}`;
  const reserved = new Set(["mod+L", "mod+N", "mod+R", "mod+T", "mod+W", "mod+Q", "mod+shift+T", "alt+F4"]);
  return reserved.has(signature) ? "That combination is used by your browser or operating system. Choose another shortcut." : null;
}
