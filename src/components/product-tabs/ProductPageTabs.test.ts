import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("ProductPageTabs", () => {
  it("is the single page-tabs implementation used by Bills and VAT", () => {
    const billsPage = readFileSync(
      new URL("../../pages/spend/BillsPage.tsx", import.meta.url),
      "utf8",
    );
    const vatPage = readFileSync(
      new URL("../../pages/spend/VatOverviewPage.v3.tsx", import.meta.url),
      "utf8",
    );

    expect(billsPage).toContain("<ProductPageTabs");
    expect(vatPage).toContain("<ProductPageTabs");
    expect(billsPage).not.toContain("<Tabs");
    expect(vatPage).not.toContain("<Tabs");
    expect(billsPage).not.toContain('variant="underline"');
    expect(vatPage).toContain('useState<"default" | "underline">("underline")');
    expect(vatPage).toContain("variant={tabVariant}");
    expect(vatPage).toContain('currentVariant === "underline" ? "default" : "underline"');
  });

  it("retains the compensated focus gutter without disabling Carbon clipping", () => {
    const css = readFileSync(new URL("./product-page-tabs.css", import.meta.url), "utf8");

    expect(css).toContain("margin-inline: var(--spacingNeg075)");
    expect(css).toContain("padding-inline: var(--spacing075)");
    expect(css).toContain("width: calc(100% + var(--spacing150))");
    expect(css).not.toMatch(/overflow(?:-x)?:\s*visible/);
  });

  it("keeps the underline variant flat and uses the VAT pod border token", () => {
    const css = readFileSync(new URL("./product-page-tabs.css", import.meta.url), "utf8");

    expect(css).toContain("background: var(--colorsUtilityMajor075)");
    expect(css).toContain('border-radius: var(--borderRadius000)');
    expect(css).toContain('width: 100%');
    expect(css).not.toMatch(/product-page-tabs--underline[^}]*:focus/);
  });
});
