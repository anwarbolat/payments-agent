import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAskSageCopilot } from "./useAskSageCopilot";
import {
  DEFERRED_COPILOT_OPEN_STATE_KEY,
  readDeferredCopilotOpenPayload,
} from "../utils/deferredCopilotOpen";

/** Delay after paint so the destination page is visible before the dock slides in. */
const COPILOT_OPEN_AFTER_PAGE_MS = 320;

/**
 * After navigating to a product page with deferred Copilot state, wait until
 * that page has painted, then slide the docked chat in.
 *
 * PROTOTYPE: fixed settle delay stands in for real data-load completion.
 */
export function useDeferredCopilotOpenFromLocation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { startAgentHubTask } = useAskSageCopilot();
  const openedForKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const payload = readDeferredCopilotOpenPayload(location.state);
    if (!payload) {
      return;
    }

    const handleKey = `${location.key}:${payload.task.id}`;
    if (openedForKeyRef.current === handleKey) {
      return;
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      if (cancelled) {
        return;
      }

      // Mark after the delay so React Strict Mode’s effect remount can reschedule.
      openedForKeyRef.current = handleKey;
      startAgentHubTask(payload.task, {
        returnPath: payload.returnPath,
      });

      // Clear one-shot state only after opening — clearing earlier cancelled this timer.
      const restState =
        location.state && typeof location.state === "object"
          ? { ...(location.state as Record<string, unknown>) }
          : {};
      delete restState[DEFERRED_COPILOT_OPEN_STATE_KEY];
      navigate(
        {
          pathname: location.pathname,
          search: location.search,
          hash: location.hash,
        },
        {
          replace: true,
          state: Object.keys(restState).length > 0 ? restState : null,
        },
      );
    }, COPILOT_OPEN_AFTER_PAGE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [
    location.hash,
    location.key,
    location.pathname,
    location.search,
    location.state,
    navigate,
    startAgentHubTask,
  ]);
}
