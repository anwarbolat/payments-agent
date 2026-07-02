// PROTOTYPE: localStorage stand-in for invoice file uploads — replace with real API storage

const STORAGE_PREFIX = "sage-copilot-invoice-attachment:";

/** Demo limit — localStorage quota is much smaller than production upload limits */
export const INVOICE_ATTACHMENT_MAX_BYTES = 2 * 1024 * 1024;

const ACCEPTED_MIME_TYPES = new Set(["application/pdf", "image/png", "image/jpeg"]);

export type StoredInvoiceAttachment = {
  id: string;
  filename: string;
  mimeType: string;
  dataUrl: string;
  uploadedAt: string;
};

function storageKey(invoiceNumber: string) {
  return `${STORAGE_PREFIX}${invoiceNumber}`;
}

export function getStoredInvoiceAttachment(invoiceNumber: string): StoredInvoiceAttachment | null {
  try {
    const raw = window.localStorage.getItem(storageKey(invoiceNumber));
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as StoredInvoiceAttachment;
  } catch {
    return null;
  }
}

export function saveStoredInvoiceAttachment(
  invoiceNumber: string,
  attachment: StoredInvoiceAttachment
): void {
  window.localStorage.setItem(storageKey(invoiceNumber), JSON.stringify(attachment));
}

export function removeStoredInvoiceAttachment(invoiceNumber: string): void {
  window.localStorage.removeItem(storageKey(invoiceNumber));
}

export function isAcceptedInvoiceAttachment(file: File): boolean {
  if (ACCEPTED_MIME_TYPES.has(file.type)) {
    return true;
  }

  const extension = file.name.split(".").pop()?.toLowerCase();
  return extension === "pdf" || extension === "png" || extension === "jpg" || extension === "jpeg";
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}
