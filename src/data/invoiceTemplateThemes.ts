// MOCK DATA — replace with onboarding invoice-template theme API responses.

export const INVOICE_TEMPLATE_THEME_OPTIONS = [
  { id: "sage", label: "Sage green", displayValue: "#007E45" },
  { id: "neutral", label: "Neutral grey", displayValue: "#668494" },
  { id: "ink", label: "Ink", displayValue: "#00324C" },
  { id: "lavender", label: "Lavender", displayValue: "#B3C2C9" },
  { id: "blue", label: "Blue", displayValue: "#0060A7" },
  { id: "light-green", label: "Light green", displayValue: "#33A14D" },
  { id: "gold", label: "Gold", displayValue: "#EF6700" },
  { id: "forest", label: "Forest green", displayValue: "#006819" },
  { id: "brown", label: "Brown", displayValue: "#A74800" },
  { id: "orange", label: "Orange", displayValue: "#F28533" },
  { id: "red", label: "Red", displayValue: "#CB374A" },
  { id: "plum", label: "Plum", displayValue: "#A22C3B" },
  { id: "rose", label: "Rose", displayValue: "#DB7380" },
] as const;

export type InvoiceTemplateThemeId =
  (typeof INVOICE_TEMPLATE_THEME_OPTIONS)[number]["id"];

/** Default accent colour for Rose & Rye welcome onboarding. */
export const DEFAULT_INVOICE_TEMPLATE_THEME: InvoiceTemplateThemeId = "rose";

export const DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX: string =
  INVOICE_TEMPLATE_THEME_OPTIONS.find((option) => option.id === "rose")
    ?.displayValue ?? "#DB7380";

/**
 * Suggested layout variants shown as Theme 1 / 2 / 3 tabs in chat.
 * Colour accent is controlled separately via the colour picker.
 * Theme 1 (cream) is the default — matches the Rose & Rye logo ground.
 */
export const INVOICE_TEMPLATE_LAYOUT_OPTIONS = [
  {
    id: "cream",
    label: "Theme 1",
    panelId: "invoice-template-layout-cream",
  },
  {
    id: "classic",
    label: "Theme 2",
    panelId: "invoice-template-layout-classic",
  },
  {
    id: "bold",
    label: "Theme 3",
    panelId: "invoice-template-layout-bold",
  },
] as const;

export type InvoiceTemplateLayoutId =
  (typeof INVOICE_TEMPLATE_LAYOUT_OPTIONS)[number]["id"];

export const DEFAULT_INVOICE_TEMPLATE_LAYOUT: InvoiceTemplateLayoutId = "cream";

export function isInvoiceTemplateLayoutId(
  value: unknown,
): value is InvoiceTemplateLayoutId {
  return INVOICE_TEMPLATE_LAYOUT_OPTIONS.some((option) => option.id === value);
}

export const WELCOME_INVOICE_STYLE_ACTIONS = [
  "Use this style",
  "Pick a different colour",
] as const;

export function findInvoiceTemplateThemeByHex(hex: string) {
  const normalised = hex.trim().toUpperCase();
  return INVOICE_TEMPLATE_THEME_OPTIONS.find(
    (option) => option.displayValue.toUpperCase() === normalised,
  );
}
