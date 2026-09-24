import type { Icon } from "@tabler/icons-react";
import {
  NEW_PRODUCT_FLAT_NAV_GROUPS,
  type GlobalNavigationGroup,
  type GlobalNavigationItem,
} from "./globalNavigation";

export type FlatNavTabId = string;

/** Tabs that stay visible and pinned (Home). */
export const FLAT_NAV_TAB_LOCKED_IDS = ["home"] as const;

export type FlatNavTabConfigEntry = {
  id: FlatNavTabId;
  label: string;
  icon: Icon;
  locked: boolean;
};

const flatNavItems = (): GlobalNavigationItem[] =>
  NEW_PRODUCT_FLAT_NAV_GROUPS.flatMap((group) =>
    group.items.filter((item) => item.presentation !== "card"),
  );

export const DEFAULT_FLAT_NAV_TAB_ORDER: readonly FlatNavTabId[] = flatNavItems().map(
  (item) => item.id,
);

export function isLockedFlatNavTabId(id: FlatNavTabId): boolean {
  return (FLAT_NAV_TAB_LOCKED_IDS as readonly string[]).includes(id);
}

export const FLAT_NAV_TAB_CONFIG_ENTRIES: FlatNavTabConfigEntry[] = flatNavItems().map(
  (item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
    locked: isLockedFlatNavTabId(item.id),
  }),
);

export const DEFAULT_FLAT_NAV_TAB_VISIBILITY: Record<FlatNavTabId, boolean> =
  Object.fromEntries(DEFAULT_FLAT_NAV_TAB_ORDER.map((id) => [id, true]));

function isFlatNavTabId(value: unknown): value is FlatNavTabId {
  return typeof value === "string" && DEFAULT_FLAT_NAV_TAB_ORDER.includes(value);
}

export function normalizeFlatNavTabOrder(order: unknown): readonly FlatNavTabId[] {
  if (!Array.isArray(order)) return DEFAULT_FLAT_NAV_TAB_ORDER;

  const seen = new Set<FlatNavTabId>();
  const next: FlatNavTabId[] = [];

  for (const entry of order) {
    if (isFlatNavTabId(entry) && !seen.has(entry)) {
      seen.add(entry);
      next.push(entry);
    }
  }

  for (const id of DEFAULT_FLAT_NAV_TAB_ORDER) {
    if (!seen.has(id)) {
      next.push(id);
    }
  }

  return pinLockedTabsFirst(next);
}

export function normalizeFlatNavTabVisibility(
  visibility: unknown,
): Record<FlatNavTabId, boolean> {
  const next = { ...DEFAULT_FLAT_NAV_TAB_VISIBILITY };

  if (visibility && typeof visibility === "object") {
    for (const id of DEFAULT_FLAT_NAV_TAB_ORDER) {
      const value = (visibility as Record<string, unknown>)[id];
      if (typeof value === "boolean") {
        next[id] = value;
      }
    }
  }

  for (const lockedId of FLAT_NAV_TAB_LOCKED_IDS) {
    next[lockedId] = true;
  }

  return next;
}

/** Locked tabs (Home) always lead the order. */
export function pinLockedTabsFirst(order: readonly FlatNavTabId[]): FlatNavTabId[] {
  const locked = FLAT_NAV_TAB_LOCKED_IDS.filter((id) => order.includes(id));
  const rest = order.filter((id) => !isLockedFlatNavTabId(id));
  return [...locked, ...rest];
}

export function applyFlatNavTabPreferences(
  groups: GlobalNavigationGroup[],
  order: readonly FlatNavTabId[],
  visibility: Record<FlatNavTabId, boolean>,
): GlobalNavigationGroup[] {
  const itemById = new Map<FlatNavTabId, GlobalNavigationItem>();

  for (const group of groups) {
    for (const item of group.items) {
      if (item.presentation !== "card") {
        itemById.set(item.id, item);
      }
    }
  }

  const items = pinLockedTabsFirst([...order])
    .filter((id) => visibility[id] !== false)
    .map((id) => itemById.get(id))
    .filter((item): item is GlobalNavigationItem => Boolean(item));

  if (items.length === 0) {
    const home = itemById.get("home");
    return groups.map((group) => ({
      ...group,
      items: home ? [home] : group.items,
    }));
  }

  return groups.map((group, index) =>
    index === 0 ? { ...group, items } : { ...group, items: [] },
  );
}
