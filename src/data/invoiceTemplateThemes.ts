// MOCK DATA — replace with onboarding invoice-template theme API responses.
import { SAGE_TOKEN_HEX } from "../utils/sageTokenHex";

export const INVOICE_TEMPLATE_THEME_OPTIONS = [
  { id: "sage", label: "Sage green", displayValue: SAGE_TOKEN_HEX.actionMajor500 },
  { id: "neutral", label: "Neutral grey", displayValue: SAGE_TOKEN_HEX.utilityMajor300 },
  { id: "ink", label: "Ink", displayValue: SAGE_TOKEN_HEX.utilityMajor500 },
  { id: "lavender", label: "Lavender", displayValue: SAGE_TOKEN_HEX.utilityMajor150 },
  { id: "blue", label: "Blue", displayValue: SAGE_TOKEN_HEX.semanticInfo500 },
  { id: "light-green", label: "Light green", displayValue: SAGE_TOKEN_HEX.semanticPositive400 },
  { id: "gold", label: "Gold", displayValue: SAGE_TOKEN_HEX.semanticCaution500 },
  { id: "forest", label: "Forest green", displayValue: SAGE_TOKEN_HEX.semanticPositive600 },
  { id: "brown", label: "Brown", displayValue: SAGE_TOKEN_HEX.semanticCaution650 },
  { id: "orange", label: "Orange", displayValue: SAGE_TOKEN_HEX.semanticCaution400 },
  { id: "red", label: "Red", displayValue: SAGE_TOKEN_HEX.semanticNegative500 },
  { id: "plum", label: "Plum", displayValue: SAGE_TOKEN_HEX.semanticNegative600 },
  { id: "rose", label: "Rose", displayValue: SAGE_TOKEN_HEX.semanticNegative350 },
] as const;

export type InvoiceTemplateThemeId =
  (typeof INVOICE_TEMPLATE_THEME_OPTIONS)[number]["id"];

/** Default accent colour for Rose & Rye welcome onboarding. */
export const DEFAULT_INVOICE_TEMPLATE_THEME: InvoiceTemplateThemeId = "rose";

export const DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX: string =
  INVOICE_TEMPLATE_THEME_OPTIONS.find((option) => option.id === "rose")
    ?.displayValue ?? SAGE_TOKEN_HEX.semanticNegative350;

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
