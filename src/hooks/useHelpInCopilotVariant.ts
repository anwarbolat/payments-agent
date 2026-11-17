import { useEffect, useState } from "react";

const HELP_IN_COPILOT_VARIANT_STORAGE_KEY = "uifork-component-HelpInCopilot";

export type HelpInCopilotVariant = "v1" | "v2" | "v3" | "v4";

function getSelectedVariant(): HelpInCopilotVariant {
  if (typeof window === "undefined") return "v1";

  const storedValue = window.localStorage.getItem(HELP_IN_COPILOT_VARIANT_STORAGE_KEY);
  if (!storedValue) return "v1";

  try {
    const parsedValue: unknown = JSON.parse(storedValue);
    return parsedValue === "v2" || parsedValue === "v3" || parsedValue === "v4"
      ? parsedValue
      : "v1";
  } catch {
    return storedValue === "v2" || storedValue === "v3" || storedValue === "v4"
      ? storedValue
      : "v1";
  }
}

/** Keeps the support handover aligned with the HelpInCopilot UIFork selection. */
export function useHelpInCopilotVariant(): HelpInCopilotVariant {
  const [variant, setVariant] = useState<HelpInCopilotVariant>(getSelectedVariant);

  useEffect(() => {
    const updateVariant = (event: StorageEvent) => {
      if (event.key === HELP_IN_COPILOT_VARIANT_STORAGE_KEY) setVariant(getSelectedVariant());
    };

    window.addEventListener("storage", updateVariant);
    return () => window.removeEventListener("storage", updateVariant);
  }, []);

  return variant;
}
