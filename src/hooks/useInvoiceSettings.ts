import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_INVOICE_SETTINGS,
  isInvoicePaymentTermId,
  type InvoicePaymentTermId,
  type InvoiceSettings,
} from "../data/invoiceSettingsData";
import {
  isInvoiceTemplateLayoutId,
  type InvoiceTemplateLayoutId,
} from "../data/invoiceTemplateThemes";
import { normaliseHex } from "../utils/invoiceTemplateContrast";

export const INVOICE_SETTINGS_STORAGE_KEY = "sage-invoice-settings-v1";

function readSettings(): InvoiceSettings {
  if (typeof window === "undefined") return DEFAULT_INVOICE_SETTINGS;

  try {
    const stored = window.localStorage.getItem(INVOICE_SETTINGS_STORAGE_KEY);
    if (!stored) return DEFAULT_INVOICE_SETTINGS;

    const parsed = JSON.parse(stored) as Partial<InvoiceSettings>;
    const accentHex = normaliseHex(parsed.accentHex ?? "") ?? DEFAULT_INVOICE_SETTINGS.accentHex;

    return {
      layout: isInvoiceTemplateLayoutId(parsed.layout)
        ? parsed.layout
        : DEFAULT_INVOICE_SETTINGS.layout,
      accentHex,
      paymentTermId: isInvoicePaymentTermId(parsed.paymentTermId)
        ? parsed.paymentTermId
        : DEFAULT_INVOICE_SETTINGS.paymentTermId,
      defaultNote:
        typeof parsed.defaultNote === "string"
          ? parsed.defaultNote
          : DEFAULT_INVOICE_SETTINGS.defaultNote,
    };
  } catch {
    return DEFAULT_INVOICE_SETTINGS;
  }
}

let invoiceSettings = readSettings();
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== INVOICE_SETTINGS_STORAGE_KEY) return;
  invoiceSettings = readSettings();
  emitChange();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined" && listeners.size === 1) {
    window.addEventListener("storage", syncFromStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined" && listeners.size === 0) {
      window.removeEventListener("storage", syncFromStorage);
    }
  };
}

function getSnapshot() {
  return invoiceSettings;
}

function updateSettings(partial: Partial<InvoiceSettings>) {
  invoiceSettings = { ...invoiceSettings, ...partial };

  try {
    window.localStorage.setItem(
      INVOICE_SETTINGS_STORAGE_KEY,
      JSON.stringify(invoiceSettings),
    );
  } catch {
    // PROTOTYPE: keep the in-memory selection when storage is unavailable.
  }

  emitChange();
}

/** Persistent prototype preference for invoice appearance and defaults. */
export function useInvoiceSettings() {
  const settings = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_INVOICE_SETTINGS);

  const setLayout = useCallback((layout: InvoiceTemplateLayoutId) => {
    updateSettings({ layout });
  }, []);

  const setAccentHex = useCallback((accentHex: string) => {
    const normalised = normaliseHex(accentHex);
    if (!normalised) return;
    updateSettings({ accentHex: normalised });
  }, []);

  const setPaymentTermId = useCallback((paymentTermId: InvoicePaymentTermId) => {
    updateSettings({ paymentTermId });
  }, []);

  const setDefaultNote = useCallback((defaultNote: string) => {
    updateSettings({ defaultNote });
  }, []);

  const restoreDefaults = useCallback(() => {
    updateSettings(DEFAULT_INVOICE_SETTINGS);
  }, []);

  return {
    ...settings,
    setLayout,
    setAccentHex,
    setPaymentTermId,
    setDefaultNote,
    restoreDefaults,
  };
}
