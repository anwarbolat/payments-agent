import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { CopilotComposerPill } from "../copilot-sidebar/types";

type AgentHubComposerContextValue = {
  /** Context chips shown above the ask box (e.g. a priority pod added from For you) */
  contextPills: CopilotComposerPill[];
  /** Adds a pill if it isn’t already there, then focuses the ask box */
  addContextPill: (pill: CopilotComposerPill) => void;
  removeContextPill: (pillId: string) => void;
  clearContextPills: () => void;
  /** Bumped when a pill is added so the composer can place the caret for typing */
  focusComposerRequest: number;
};

const AgentHubComposerContext = createContext<AgentHubComposerContextValue | null>(null);

/**
 * Lets For you pods (and anything else under the hub) drop context into the
 * Copilot ask box without threading props through the feed lead.
 */
export function AgentHubComposerProvider({ children }: { children: ReactNode }) {
  const [contextPills, setContextPills] = useState<CopilotComposerPill[]>([]);
  const [focusComposerRequest, setFocusComposerRequest] = useState(0);

  const addContextPill = useCallback((pill: CopilotComposerPill) => {
    setContextPills((previous) => {
      if (previous.some((existing) => existing.id === pill.id)) {
        return previous;
      }
      return [...previous, pill];
    });
    setFocusComposerRequest((n) => n + 1);
  }, []);

  const removeContextPill = useCallback((pillId: string) => {
    setContextPills((previous) => previous.filter((pill) => pill.id !== pillId));
  }, []);

  const clearContextPills = useCallback(() => {
    setContextPills([]);
  }, []);

  const value = useMemo(
    () => ({
      contextPills,
      addContextPill,
      removeContextPill,
      clearContextPills,
      focusComposerRequest,
    }),
    [
      addContextPill,
      clearContextPills,
      contextPills,
      focusComposerRequest,
      removeContextPill,
    ],
  );

  return (
    <AgentHubComposerContext.Provider value={value}>{children}</AgentHubComposerContext.Provider>
  );
}

export function useAgentHubComposerContext() {
  return useContext(AgentHubComposerContext);
}
