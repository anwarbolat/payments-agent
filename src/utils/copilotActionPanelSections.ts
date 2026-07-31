import type { CopilotAction } from "../data/copilotActionCatalog";

export type ActionPanelSectionId = "pinned" | "recent" | "all";

export type ActionPanelSection = {
  id: ActionPanelSectionId;
  title: string;
  actions: CopilotAction[];
};

type BuildSectionsInput = {
  categoryActions: CopilotAction[];
  pinnedActionIds: ReadonlySet<string>;
  recentActionIds: readonly string[];
  actionsById: ReadonlyMap<string, CopilotAction>;
};

/**
 * Each action appears once — pinned first, then recent (excluding pinned), then the rest.
 */
export function buildActionPanelSections({
  categoryActions,
  pinnedActionIds,
  recentActionIds,
  actionsById,
}: BuildSectionsInput): ActionPanelSection[] {
  const inCategory = new Set(categoryActions.map((action) => action.id));
  const placed = new Set<string>();

  const pinned = categoryActions.filter((action) => {
    if (!pinnedActionIds.has(action.id)) return false;
    placed.add(action.id);
    return true;
  });

  const recent: CopilotAction[] = [];
  for (const actionId of recentActionIds) {
    if (placed.has(actionId) || !inCategory.has(actionId)) continue;
    const action = actionsById.get(actionId);
    if (!action) continue;
    recent.push(action);
    placed.add(actionId);
  }

  const all = categoryActions.filter((action) => !placed.has(action.id));

  const sections: ActionPanelSection[] = [];
  if (pinned.length > 0) {
    sections.push({ id: "pinned", title: "Pinned", actions: pinned });
  }
  if (recent.length > 0) {
    sections.push({ id: "recent", title: "Recently used", actions: recent });
  }
  if (all.length > 0) {
    sections.push({ id: "all", title: "All actions", actions: all });
  }

  return sections;
}
