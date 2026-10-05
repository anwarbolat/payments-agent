import { useCallback, useEffect, useState } from "react";
import {
  COPILOT_LOADING_WAIT_CHANGE_EVENT,
  isCopilotLoadingWaitMultiplier,
  readCopilotLoadingWaitMultiplier,
  writeCopilotLoadingWaitMultiplier,
  type CopilotLoadingWaitMultiplier,
} from "../utils/copilotLoadingWait";

/**
 * 1× / 2× / 3× multiplier for simulated Copilot response wait.
 * Shared by Settings and the chat send path (via readCopilotLoadingWaitMultiplier).
 */
export function useCopilotLoadingWaitMultiplier(
  defaultMultiplier: CopilotLoadingWaitMultiplier = 1,
) {
  const [multiplier, setMultiplierState] = useState<CopilotLoadingWaitMultiplier>(() =>
    typeof window === "undefined"
      ? defaultMultiplier
      : readCopilotLoadingWaitMultiplier(defaultMultiplier),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "sage-copilot-loading-wait-multiplier" || event.newValue == null) {
        return;
      }
      const parsed = Number(event.newValue);
      if (isCopilotLoadingWaitMultiplier(parsed)) {
        setMultiplierState(parsed);
      }
    };
    const onLocalChange = (event: Event) => {
      const detail = (event as CustomEvent<{ multiplier: CopilotLoadingWaitMultiplier }>).detail;
      if (isCopilotLoadingWaitMultiplier(detail?.multiplier)) {
        setMultiplierState(detail.multiplier);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(COPILOT_LOADING_WAIT_CHANGE_EVENT, onLocalChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(COPILOT_LOADING_WAIT_CHANGE_EVENT, onLocalChange);
    };
  }, []);

  const setMultiplier = useCallback((next: CopilotLoadingWaitMultiplier) => {
    writeCopilotLoadingWaitMultiplier(next);
    setMultiplierState(next);
  }, []);

  return [multiplier, setMultiplier] as const;
}
