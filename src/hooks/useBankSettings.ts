import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_COPILOT_AUTOMATION_LEVEL,
  type CopilotAutomationLevel,
} from "../components/bank-account/CopilotAutomationLevelSlider";

type BankSettings = {
  copilotAutomationLevel: CopilotAutomationLevel;
  suggestCategoryEnabled: boolean;
  categoryChangeFeedbackEnabled: boolean;
};

let bankSettings: BankSettings = {
  copilotAutomationLevel: DEFAULT_COPILOT_AUTOMATION_LEVEL,
  suggestCategoryEnabled: true,
  categoryChangeFeedbackEnabled: true,
};

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return bankSettings;
}

function updateSettings(partial: Partial<BankSettings>) {
  bankSettings = { ...bankSettings, ...partial };
  emitChange();
}

/** PROTOTYPE: shared bank settings — session-only, synced across bank UI and settings. */
export function useBankSettings() {
  const settings = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const setCopilotAutomationLevel = useCallback((level: CopilotAutomationLevel) => {
    updateSettings({
      copilotAutomationLevel: level,
      ...(level === 0 ? { categoryChangeFeedbackEnabled: false } : {}),
    });
  }, []);

  const setSuggestCategoryEnabled = useCallback((enabled: boolean) => {
    updateSettings({ suggestCategoryEnabled: enabled });
  }, []);

  const setCategoryChangeFeedbackEnabled = useCallback((enabled: boolean) => {
    if (bankSettings.copilotAutomationLevel === 0 && enabled) return;
    updateSettings({ categoryChangeFeedbackEnabled: enabled });
  }, []);

  return {
    ...settings,
    setCopilotAutomationLevel,
    setSuggestCategoryEnabled,
    setCategoryChangeFeedbackEnabled,
  };
}
