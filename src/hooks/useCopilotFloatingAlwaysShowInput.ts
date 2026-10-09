import { useCallback, useEffect, useState } from "react";
import {
  COPILOT_FLOATING_ALWAYS_SHOW_INPUT_CHANGE_EVENT,
  readCopilotFloatingAlwaysShowInput,
  writeCopilotFloatingAlwaysShowInput,
} from "../utils/copilotFloatingAlwaysShowInput";

/**
 * Floating Copilot preference: keep the ask field open by default.
 * Scroll down collapses to the icon; scroll up expands it again.
 */
export function useCopilotFloatingAlwaysShowInput(
  defaultEnabled = false,
) {
  const [enabled, setEnabledState] = useState(() =>
    typeof window === "undefined"
      ? defaultEnabled
      : readCopilotFloatingAlwaysShowInput(defaultEnabled),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "sage-copilot-floating-always-show-input") return;
      if (event.newValue === "true") setEnabledState(true);
      if (event.newValue === "false") setEnabledState(false);
    };
    const onLocalChange = (event: Event) => {
      const detail = (event as CustomEvent<{ enabled: boolean }>).detail;
      if (typeof detail?.enabled === "boolean") {
        setEnabledState(detail.enabled);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(
      COPILOT_FLOATING_ALWAYS_SHOW_INPUT_CHANGE_EVENT,
      onLocalChange,
    );
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(
        COPILOT_FLOATING_ALWAYS_SHOW_INPUT_CHANGE_EVENT,
        onLocalChange,
      );
    };
  }, []);

  const setEnabled = useCallback((next: boolean) => {
    writeCopilotFloatingAlwaysShowInput(next);
    setEnabledState(next);
  }, []);

  return [enabled, setEnabled] as const;
}
