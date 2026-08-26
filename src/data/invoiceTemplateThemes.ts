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
  { id: "purple", label: "Purple", displayValue: "#335B70" },
] as const;

export type InvoiceTemplateThemeId =
  (typeof INVOICE_TEMPLATE_THEME_OPTIONS)[number]["id"];

/** Default theme for Rose & Rye welcome onboarding. */
export const DEFAULT_INVOICE_TEMPLATE_THEME: InvoiceTemplateThemeId = "rose";
