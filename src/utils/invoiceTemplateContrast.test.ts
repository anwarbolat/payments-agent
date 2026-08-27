import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  resolveInvoiceAccessiblePalette,
} from "./invoiceTemplateContrast";

describe("resolveInvoiceAccessiblePalette", () => {
  it("keeps light surfaces readable for cream layouts", () => {
    const palette = resolveInvoiceAccessiblePalette("#F5D0D0", "cream");

    expect(contrastRatio(palette.ink, palette.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(palette.accent, palette.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("uses light ink on a darkened surface for light accents in bold layout", () => {
    const palette = resolveInvoiceAccessiblePalette("#F7C8C8", "bold");

    expect(contrastRatio(palette.ink, palette.surface)).toBeGreaterThanOrEqual(4.5);
    expect(palette.surface.toLowerCase()).not.toBe("#f7c8c8");
  });

  it("uses light ink on dark accents in bold layout", () => {
    const palette = resolveInvoiceAccessiblePalette("#00324C", "bold");

    expect(contrastRatio(palette.ink, palette.surface)).toBeGreaterThanOrEqual(4.5);
  });
});
