import type { AgentHubTask } from "../data/agentHubData";

/** React Router location.state key for opening Copilot after a destination page paints. */
export const DEFERRED_COPILOT_OPEN_STATE_KEY = "deferredCopilotOpen" as const;

export type DeferredCopilotOpenPayload = {
  task: AgentHubTask;
  /** Where closing Copilot should return (usually the destination route). */
  returnPath?: string;
};

export type DeferredCopilotOpenLocationState = {
  [DEFERRED_COPILOT_OPEN_STATE_KEY]?: DeferredCopilotOpenPayload;
};

export function buildDeferredCopilotOpenLocationState(
  payload: DeferredCopilotOpenPayload,
): DeferredCopilotOpenLocationState {
  return { [DEFERRED_COPILOT_OPEN_STATE_KEY]: payload };
}

export function readDeferredCopilotOpenPayload(
  state: unknown,
): DeferredCopilotOpenPayload | null {
  if (!state || typeof state !== "object") {
    return null;
  }

  const payload = (state as DeferredCopilotOpenLocationState)[
    DEFERRED_COPILOT_OPEN_STATE_KEY
  ];
  if (!payload?.task?.id || !payload.task.title) {
    return null;
  }

  return payload;
}
