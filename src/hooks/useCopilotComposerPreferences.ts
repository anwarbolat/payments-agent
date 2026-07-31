import { useCallback, useEffect, useMemo, useState } from "react";
import {
  COPILOT_ACTION_CATALOG,
  type CopilotWorkflow,
} from "../data/copilotActionCatalog";
import {
  loadComposerPreferences,
  recordActionUsed,
  saveComposerPreferences,
  togglePinnedAction,
  type CopilotComposerPreferences,
} from "../utils/copilotComposerStorage";

function cloneWorkflow(workflow: CopilotWorkflow): CopilotWorkflow {
  return {
    ...workflow,
    steps: workflow.steps.map((step) => ({ ...step })),
  };
}

export function useCopilotComposerPreferences() {
  const [preferences, setPreferences] = useState<CopilotComposerPreferences>(() =>
    loadComposerPreferences(),
  );

  useEffect(() => {
    saveComposerPreferences(preferences);
  }, [preferences]);

  const actionsById = useMemo(
    () => new Map(COPILOT_ACTION_CATALOG.map((action) => [action.id, action])),
    [],
  );

  const pinnedActionIds = useMemo(
    () => new Set(preferences.pinnedActionIds),
    [preferences.pinnedActionIds],
  );

  const markActionUsed = useCallback((actionId: string) => {
    setPreferences((previous) => recordActionUsed(previous, actionId));
  }, []);

  const togglePin = useCallback((actionId: string) => {
    setPreferences((previous) => togglePinnedAction(previous, actionId));
  }, []);

  const upsertWorkflow = useCallback((workflow: CopilotWorkflow) => {
    setPreferences((previous) => {
      const existingIndex = previous.workflows.findIndex((item) => item.id === workflow.id);
      const workflows =
        existingIndex >= 0
          ? previous.workflows.map((item, index) => (index === existingIndex ? workflow : item))
          : [...previous.workflows, workflow];
      return { ...previous, workflows };
    });
  }, []);

  const deleteWorkflow = useCallback((workflowId: string) => {
    setPreferences((previous) => ({
      ...previous,
      workflows: previous.workflows.filter((workflow) => workflow.id !== workflowId),
    }));
  }, []);

  const duplicateWorkflow = useCallback((workflowId: string) => {
    setPreferences((previous) => {
      const source = previous.workflows.find((workflow) => workflow.id === workflowId);
      if (!source) return previous;
      const now = new Date().toISOString();
      const copy: CopilotWorkflow = {
        ...cloneWorkflow(source),
        id: `${source.id}-copy-${now.slice(11, 19).replace(/:/g, "")}`,
        name: `${source.name} (copy)`,
        createdAt: now,
        updatedAt: now,
      };
      return { ...previous, workflows: [...previous.workflows, copy] };
    });
  }, []);

  return {
    preferences,
    actionsById,
    pinnedActionIds,
    markActionUsed,
    togglePin,
    upsertWorkflow,
    deleteWorkflow,
    duplicateWorkflow,
  };
}
