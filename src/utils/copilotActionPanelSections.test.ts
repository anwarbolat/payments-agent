import { describe, expect, it } from "vitest";
import { buildActionPanelSections } from "./copilotActionPanelSections";
import {
  COPILOT_ACTION_CATALOG,
  getCopilotActionsForCategory,
} from "../data/copilotActionCatalog";

describe("buildActionPanelSections", () => {
  const actionsById = new Map(COPILOT_ACTION_CATALOG.map((action) => [action.id, action]));
  const chaseActions = getCopilotActionsForCategory("chase");

  it("places pinned actions only in the pinned section", () => {
    const sections = buildActionPanelSections({
      categoryActions: chaseActions,
      pinnedActionIds: new Set(["chase-overdue"]),
      recentActionIds: ["chase-customer"],
      actionsById,
    });

    const pinned = sections.find((section) => section.id === "pinned");
    const all = sections.find((section) => section.id === "all");
    expect(pinned?.actions.map((action) => action.id)).toEqual(["chase-overdue"]);
    expect(all?.actions.some((action) => action.id === "chase-overdue")).toBe(false);
  });

  it("orders recent actions after pinned and excludes duplicates", () => {
    const sections = buildActionPanelSections({
      categoryActions: chaseActions,
      pinnedActionIds: new Set(["chase-overdue"]),
      recentActionIds: ["chase-statement", "chase-overdue", "chase-customer"],
      actionsById,
    });

    const recent = sections.find((section) => section.id === "recent");
    expect(recent?.actions.map((action) => action.id)).toEqual(["chase-statement", "chase-customer"]);
  });

  it("lists remaining category actions under all actions", () => {
    const sections = buildActionPanelSections({
      categoryActions: chaseActions,
      pinnedActionIds: new Set(),
      recentActionIds: [],
      actionsById,
    });

    expect(sections).toHaveLength(1);
    expect(sections[0].id).toBe("all");
    expect(sections[0].actions).toHaveLength(chaseActions.length);
  });
});
