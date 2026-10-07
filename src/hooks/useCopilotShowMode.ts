import { useCallback, useEffect, useState } from "react";
import {
  COPILOT_SHOW_MODE_CHANGE_EVENT,
  isCopilotShowMode,
  readCopilotShowMode,
  writeCopilotShowMode,
  type CopilotShowMode,
} from "../utils/copilotShowMode";

/**
 * Shared preference for How to show Copilot: Sidebar rail vs Floating pill.
 * Persists so Settings and the product shell stay in sync.
 */
export function useCopilotShowMode(defaultMode: CopilotShowMode = "sidebar") {
  const [mode, setModeState] = useState<CopilotShowMode>(() =>
    typeof window === "undefined" ? defaultMode : readCopilotShowMode(defaultMode),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === "sage-copilot-show-mode" && isCopilotShowMode(event.newValue)) {
        setModeState(event.newValue);
      }
    };
    const onLocalChange = (event: Event) => {
      const detail = (event as CustomEvent<{ mode: CopilotShowMode }>).detail;
      if (isCopilotShowMode(detail?.mode)) {
        setModeState(detail.mode);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(COPILOT_SHOW_MODE_CHANGE_EVENT, onLocalChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(COPILOT_SHOW_MODE_CHANGE_EVENT, onLocalChange);
    };
  }, []);

  const setMode = useCallback((next: CopilotShowMode) => {
    writeCopilotShowMode(next);
    setModeState(next);
  }, []);

  return [mode, setMode] as const;
}
