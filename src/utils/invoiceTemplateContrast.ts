import type { InvoiceTemplateLayoutId } from "../data/invoiceTemplateThemes";
import { SAGE_TOKEN_HEX } from "./sageTokenHex";

const WHITE = SAGE_TOKEN_HEX.white;
const NEAR_BLACK = SAGE_TOKEN_HEX.nearBlack;
const LOGO_CREAM = SAGE_TOKEN_HEX.logoCream;
/** WCAG AA normal text */
const AA_CONTRAST = 4.5;

export type InvoiceAccessiblePalette = {
  accent: string;
  surface: string;
  ink: string;
  mutedInk: string;
  rule: string;
  wash: string;
};

function clampChannel(value: number) {
  return Math.min(255, Math.max(0, Math.round(value)));
}

export function normaliseHex(hex: string): string | null {
  const trimmed = hex.trim();
  const match = /^#?([0-9a-fA-F]{6})$/.exec(trimmed);
  if (!match) return null;
  return `#${match[1].toUpperCase()}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalised = normaliseHex(hex);
  if (!normalised) return null;
  return {
    r: Number.parseInt(normalised.slice(1, 3), 16),
    g: Number.parseInt(normalised.slice(3, 5), 16),
    b: Number.parseInt(normalised.slice(5, 7), 16),
  };
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b]
    .map((channel) => clampChannel(channel).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

function channelLuminance(channel: number) {
  const value = channel / 255;
  return value <= 0.03928
    ? value / 12.92
    : ((value + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  );
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const darker = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  return (lighter + 0.05) / (darker + 0.05);
}

function mixToward(
  hex: string,
  targetHex: string,
  amount: number,
): string {
  const from = hexToRgb(hex);
  const to = hexToRgb(targetHex);
  if (!from || !to) return hex;
  const t = Math.min(1, Math.max(0, amount));
  return rgbToHex(
    from.r + (to.r - from.r) * t,
    from.g + (to.g - from.g) * t,
    from.b + (to.b - from.b) * t,
  );
}

/** Darken or lighten a colour until it meets AA contrast against a fixed surface. */
function ensureContrastAgainst(
  candidate: string,
  surface: string,
  preferDarker: boolean,
): string {
  if (contrastRatio(candidate, surface) >= AA_CONTRAST) {
    return candidate;
  }

  const target = preferDarker ? NEAR_BLACK : WHITE;
  let next = candidate;
  for (let step = 1; step <= 24; step += 1) {
    next = mixToward(candidate, target, step / 24);
    if (contrastRatio(next, surface) >= AA_CONTRAST) {
      return next;
    }
  }
  return target;
}

function withAlphaMix(hex: string, against: string, amount: number) {
  return mixToward(against, hex, amount);
}

/**
 * Builds an AA-aware palette from the user's chosen accent and layout.
 * Light accents become ink on a darkened surface for Theme 3; dark accents
 * become the surface with light ink. Classic/cream keep a light surface and
 * adjust the accent until titles/borders meet AA.
 */
export function resolveInvoiceAccessiblePalette(
  accentHex: string,
  layout: InvoiceTemplateLayoutId,
): InvoiceAccessiblePalette {
  const accent = normaliseHex(accentHex) ?? SAGE_TOKEN_HEX.semanticNegative350;
  const accentIsLight = relativeLuminance(accent) > 0.45;

  if (layout === "bold") {
    if (accentIsLight) {
      // Light brand colour → use it as text; push background dark for AA.
      const surface = ensureContrastAgainst(
        mixToward(accent, NEAR_BLACK, 0.72),
        accent,
        true,
      );
      const ink = ensureContrastAgainst(accent, surface, false);
      return {
        accent: ink,
        surface,
        ink,
        mutedInk: mixToward(ink, surface, 0.22),
        rule: mixToward(ink, surface, 0.45),
        wash: mixToward(surface, NEAR_BLACK, 0.12),
      };
    }

    const surface = ensureContrastAgainst(accent, WHITE, true);
    const ink = ensureContrastAgainst(WHITE, surface, false);
    return {
      accent: surface,
      surface,
      ink,
      mutedInk: mixToward(ink, surface, 0.18),
      rule: mixToward(ink, surface, 0.45),
      wash: mixToward(surface, NEAR_BLACK, 0.12),
    };
  }

  const surface = layout === "cream" ? LOGO_CREAM : WHITE;
  const ink = ensureContrastAgainst(NEAR_BLACK, surface, true);
  const accessibleAccent = ensureContrastAgainst(accent, surface, true);

  return {
    accent: accessibleAccent,
    surface,
    ink,
    mutedInk: mixToward(ink, surface, 0.35),
    rule: mixToward(accessibleAccent, surface, 0.35),
    wash: withAlphaMix(accessibleAccent, surface, 0.12),
  };
}
