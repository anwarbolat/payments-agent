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
  | "share-idea"
  | "toggle-focus-mode"
  | "go-home"
  | "go-activity"
  | "go-setup-guide"
  | "go-transactions"
  | "go-bank-accounts"
  | "go-invoices"
  | "go-payments"
  | "go-quotes"
  | "go-bills"
  | "go-expenses"
  | "go-suppliers"
  | "go-customers"
  | "go-vat"
  | "go-income-tax"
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
    description: "Open settings.",
    group: "General",
    defaultShortcut: { key: "S", modifiers: ["mod", "alt"] },
  },
  {
    id: "share-idea",
    label: "Share an idea",
    description: "Open the feedback dialog.",
    group: "General",
    defaultShortcut: { key: "F", modifiers: ["mod", "alt"] },
  },
  {
    id: "toggle-focus-mode",
    label: "Collapse navigation",
    description: "Hide the sidebar and enter focus mode.",
    group: "General",
    defaultShortcut: { key: "M", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-home",
    label: "Home",
    description: "Open home or your business feed.",
    group: "Navigate",
    defaultShortcut: { key: "H", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-setup-guide",
    label: "Setup guide",
    description: "Open your personalised setup plan.",
    group: "Navigate",
    defaultShortcut: { key: "G", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-activity",
    label: "Activity",
    description: "Open your activity feed.",
    group: "Navigate",
    defaultShortcut: { key: "Y", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-transactions",
    label: "Transactions",
    description: "Open bank transactions.",
    group: "Navigate",
    defaultShortcut: { key: "T", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-bank-accounts",
    label: "Bank accounts",
    description: "Open connected bank accounts.",
    group: "Navigate",
    defaultShortcut: { key: "N", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-payments",
    label: "Payment links",
    description: "Open payment links.",
    group: "Navigate",
    defaultShortcut: { key: "P", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-invoices",
    label: "Invoices",
    description: "Open your sales invoices.",
    group: "Navigate",
    defaultShortcut: { key: "I", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-quotes",
    label: "Quotes",
    description: "Open sales quotes.",
    group: "Navigate",
    defaultShortcut: { key: "Q", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-bills",
    label: "Bills",
    description: "Open bills to pay.",
    group: "Navigate",
    defaultShortcut: { key: "B", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-expenses",
    label: "Expenses",
    description: "Open expenses.",
    group: "Navigate",
    defaultShortcut: { key: "E", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-suppliers",
    label: "Suppliers",
    description: "Open suppliers.",
    group: "Navigate",
    defaultShortcut: { key: "U", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-customers",
    label: "Customers",
    description: "Open customers.",
    group: "Navigate",
    defaultShortcut: { key: "C", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-vat",
    label: "VAT",
    description: "Open VAT returns and activity.",
    group: "Navigate",
    defaultShortcut: { key: "V", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-income-tax",
    label: "Income tax",
    description: "Open income tax.",
    group: "Navigate",
    defaultShortcut: { key: "L", modifiers: ["mod", "alt"] },
  },
  {
    id: "go-reports",
    label: "Reports",
    description: "Open financial reports.",
    group: "Navigate",
    defaultShortcut: { key: "R", modifiers: ["mod", "alt"] },
  },
  {
    id: "open-copilot",
    label: "Open Ask Copilot",
    description: "Open a blank Copilot chat from anywhere in the app.",
    group: "Sage Copilot",
    defaultShortcut: { key: "A", modifiers: ["mod", "alt"] },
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

    const stored = { ...(parsed as Record<string, unknown>) };
    if (stored["go-bank"] !== undefined && stored["go-transactions"] === undefined) {
      stored["go-transactions"] = stored["go-bank"];
    }
    delete stored["go-bank"];

    return Object.fromEntries(
      Object.entries(stored).filter(([id, chord]) =>
        SHORTCUT_COMMANDS.some((command) => command.id === id) && (chord === null || isChord(chord)),
      ),
    ) as ShortcutAssignments;
  } catch {
    return {};
  }
}

/** App routes opened by Navigate shortcuts — keep in sync with `ProductKeyboardShortcutHandler`. */
export const SHORTCUT_NAVIGATION_ROUTES: Partial<Record<ShortcutCommandId, string>> = {
  "go-home": "/",
  "go-setup-guide": "/setup-guide",
  "go-activity": "/activity",
  "go-transactions": "/bank/transactions",
  "go-bank-accounts": "/bank/accounts",
  "go-payments": "/payments",
  "go-invoices": "/invoices",
  "go-quotes": "/quotes",
  "go-bills": "/bills",
  "go-expenses": "/expenses",
  "go-suppliers": "/suppliers",
  "go-customers": "/customers",
  "go-vat": "/vat",
  "go-income-tax": "/tax/income-tax",
  "go-reports": "/reports",
  "go-settings": "/settings",
};

const NAV_PATH_SHORTCUT_IDS: Record<string, ShortcutCommandId> = Object.fromEntries(
  Object.entries(SHORTCUT_NAVIGATION_ROUTES).flatMap(([commandId, path]) => {
    if (!path) return [];
    const normalized = path.replace(/\/+$/, "") || "/";
    return [[normalized, commandId as ShortcutCommandId]];
  }),
);

NAV_PATH_SHORTCUT_IDS["/feed"] = "go-home";
NAV_PATH_SHORTCUT_IDS["/settings/preferences"] = "go-settings";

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

/** Map nav destinations to shortcut commands (icons-only tooltips and routing). */
export function shortcutCommandIdForNavPath(path: string): ShortcutCommandId | undefined {
  const normalized = path.split("?")[0]?.replace(/\/+$/, "") || "/";
  return NAV_PATH_SHORTCUT_IDS[normalized];
}

const NAV_ITEM_ID_SHORTCUT_IDS: Partial<Record<string, ShortcutCommandId>> = {
  home: "go-home",
  "business-feed": "go-home",
  "client-home-feed": "go-home",
  transactions: "go-transactions",
  accounts: "go-bank-accounts",
  "get-paid": "go-invoices",
  "payment-links": "go-payments",
  sales: "go-invoices",
  purchases: "go-bills",
  contacts: "go-customers",
  taxes: "go-vat",
  "setup-guide": "go-setup-guide",
};

export function shortcutCommandIdForNavItem(item: {
  id: string;
  path: string;
}): ShortcutCommandId | undefined {
  return NAV_ITEM_ID_SHORTCUT_IDS[item.id] ?? shortcutCommandIdForNavPath(item.path);
}

export function compactNavLabelWithShortcut(
  label: string,
  options: {
    path?: string;
    navItem?: { id: string; path: string };
    commandId?: ShortcutCommandId;
    iconsOnly: boolean;
    assignments: ShortcutAssignments;
  },
) {
  if (!options.iconsOnly) return label;

  const commandId =
    options.commandId ??
    (options.navItem
      ? shortcutCommandIdForNavItem(options.navItem)
      : options.path
        ? shortcutCommandIdForNavPath(options.path)
        : undefined);
  if (!commandId) return label;

  const command = SHORTCUT_COMMANDS.find((candidate) => candidate.id === commandId);
  if (!command) return label;

  const chord = getShortcut(command, options.assignments);
  if (!chord) return label;

  return `${label} [${formatShortcut(chord)}]`;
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
  const keyLabel = chord.key.length === 1 && /[a-z]/i.test(chord.key) ? chord.key.toUpperCase() : chord.key;
  return apple ? `${modifierLabels.join("")}${keyLabel}` : [...modifierLabels, keyLabel].join(" ");
}

const CODE_TO_KEY: Record<string, string> = {
  Comma: ",",
  Slash: "/",
  Period: ".",
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Semicolon: ";",
  Quote: "'",
  Backquote: "`",
};

/** Map a keydown event to the physical key so Option/Alt modified keys still match. */
export function keyFromKeyboardEvent(event: KeyboardEvent): string | null {
  const { code } = event;
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (CODE_TO_KEY[code]) return CODE_TO_KEY[code];

  const { key } = event;
  if (key.length === 1 && !["Meta", "Control", "Alt", "Shift"].includes(key)) {
    return /[a-z]/i.test(key) ? key.toUpperCase() : key;
  }

  return null;
}

export function chordFromEvent(event: KeyboardEvent): ShortcutChord | null {
  const key = keyFromKeyboardEvent(event);
  if (!key) return null;

  const modifiers: ShortcutModifier[] = [];
  if (event.metaKey || event.ctrlKey) modifiers.push("mod");
  if (event.altKey) modifiers.push("alt");
  if (event.shiftKey) modifiers.push("shift");
  if (!modifiers.includes("mod") && !modifiers.includes("alt")) return null;
  if (["Tab", "Enter", "Escape", "Backspace", "Delete", " "].includes(key)) return null;
  return { key, modifiers };
}

export function chordsMatch(left: ShortcutChord | null, right: ShortcutChord | null) {
  return Boolean(left && right && left.key === right.key && left.modifiers.length === right.modifiers.length && left.modifiers.every((item) => right.modifiers.includes(item)));
}

export function reservedShortcutMessage(chord: ShortcutChord) {
  const signature = `${chord.modifiers.slice().sort().join("+")}+${chord.key}`;
  const reserved = new Set([
    "mod+A",
    "mod+D",
    "mod+F",
    "mod+G",
    "mod+H",
    "mod+L",
    "mod+N",
    "mod+O",
    "mod+P",
    "mod+Q",
    "mod+R",
    "mod+S",
    "mod+T",
    "mod+W",
    "mod+,",
    "mod+shift+B",
    "mod+shift+I",
    "mod+shift+N",
    "mod+shift+R",
    "mod+shift+T",
    "mod+shift+V",
    "alt+F4",
  ]);
  return reserved.has(signature) ? "That combination is used by your browser or operating system. Choose another shortcut." : null;
}
