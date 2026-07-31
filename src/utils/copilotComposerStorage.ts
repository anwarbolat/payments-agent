// PROTOTYPE: localStorage persistence — replace with API-backed preferences

import {
  createDefaultCopilotWorkflows,
  type CopilotWorkflow,
} from "../data/copilotActionCatalog";

export const COPILOT_COMPOSER_STORAGE_KEY = "sage-copilot-composer-v4";

export type CopilotComposerPersistedState = {
  pinnedActionIds: string[];
  /** Most recently used first */
  recentActionIds: string[];
  workflows: CopilotWorkflow[];
};

export type CopilotComposerPreferences = CopilotComposerPersistedState & {
  /** actionId → ISO timestamp */
  lastUsedAtByActionId: Record<string, string>;
};

const STORAGE_VERSION = 1;

type StoredEnvelope = {
  version: number;
  state: CopilotComposerPersistedState;
  lastUsedAtByActionId?: Record<string, string>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function isWorkflowStep(value: unknown): value is CopilotWorkflow["steps"][number] {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.actionId === "string"
  );
}

function isWorkflow(value: unknown): value is CopilotWorkflow {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    Array.isArray(value.steps) &&
    value.steps.every(isWorkflowStep) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function sanitizeStringArray(value: unknown): string[] {
  if (!isStringArray(value)) return [];
  const seen = new Set<string>();
  return value.filter((id) => {
    if (!id.trim() || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function sanitizeLastUsedMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const next: Record<string, string> = {};
  for (const [key, raw] of Object.entries(value)) {
    if (typeof raw === "string" && raw.trim()) {
      next[key] = raw;
    }
  }
  return next;
}

export function createDefaultComposerPersistedState(): CopilotComposerPersistedState {
  return {
    pinnedActionIds: ["chase-overdue", "create-invoice"],
    recentActionIds: [],
    workflows: createDefaultCopilotWorkflows(),
  };
}

export function parseComposerPersistedState(raw: unknown): CopilotComposerPersistedState {
  const defaults = createDefaultComposerPersistedState();
  if (!isRecord(raw)) return defaults;

  const workflowsRaw = raw.workflows;
  const workflows = Array.isArray(workflowsRaw)
    ? workflowsRaw.filter(isWorkflow)
    : defaults.workflows;

  return {
    pinnedActionIds: sanitizeStringArray(raw.pinnedActionIds),
    recentActionIds: sanitizeStringArray(raw.recentActionIds),
    workflows: workflows.length > 0 ? workflows : defaults.workflows,
  };
}

export function parseStoredEnvelope(raw: unknown): CopilotComposerPreferences {
  const defaults = createDefaultComposerPersistedState();
  if (!isRecord(raw)) {
    return { ...defaults, lastUsedAtByActionId: {} };
  }

  if (typeof raw.version === "number" && raw.version === STORAGE_VERSION && isRecord(raw.state)) {
    const state = parseComposerPersistedState(raw.state);
    return {
      ...state,
      lastUsedAtByActionId: sanitizeLastUsedMap(raw.lastUsedAtByActionId),
    };
  }

  // Legacy or corrupted — treat whole object as state shape
  const state = parseComposerPersistedState(raw);
  return { ...state, lastUsedAtByActionId: {} };
}

export function loadComposerPreferences(): CopilotComposerPreferences {
  if (typeof window === "undefined") {
    return { ...createDefaultComposerPersistedState(), lastUsedAtByActionId: {} };
  }

  try {
    const raw = window.localStorage.getItem(COPILOT_COMPOSER_STORAGE_KEY);
    if (!raw) {
      return { ...createDefaultComposerPersistedState(), lastUsedAtByActionId: {} };
    }
    return parseStoredEnvelope(JSON.parse(raw) as unknown);
  } catch {
    return { ...createDefaultComposerPersistedState(), lastUsedAtByActionId: {} };
  }
}

export function saveComposerPreferences(preferences: CopilotComposerPreferences): void {
  if (typeof window === "undefined") return;

  const envelope: StoredEnvelope = {
    version: STORAGE_VERSION,
    state: {
      pinnedActionIds: preferences.pinnedActionIds,
      recentActionIds: preferences.recentActionIds,
      workflows: preferences.workflows,
    },
    lastUsedAtByActionId: preferences.lastUsedAtByActionId,
  };

  try {
    window.localStorage.setItem(COPILOT_COMPOSER_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Quota or private mode — ignore for prototype
  }
}

export function recordActionUsed(
  preferences: CopilotComposerPreferences,
  actionId: string,
  usedAt = new Date().toISOString(),
): CopilotComposerPreferences {
  const recentActionIds = [
    actionId,
    ...preferences.recentActionIds.filter((id) => id !== actionId),
  ].slice(0, 8);

  return {
    ...preferences,
    recentActionIds,
    lastUsedAtByActionId: {
      ...preferences.lastUsedAtByActionId,
      [actionId]: usedAt,
    },
  };
}

export function togglePinnedAction(
  preferences: CopilotComposerPreferences,
  actionId: string,
): CopilotComposerPreferences {
  const pinned = new Set(preferences.pinnedActionIds);
  if (pinned.has(actionId)) {
    pinned.delete(actionId);
  } else {
    pinned.add(actionId);
  }
  return { ...preferences, pinnedActionIds: [...pinned] };
}
