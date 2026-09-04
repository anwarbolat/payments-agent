import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("ProductPageTabs", () => {
  it("gives Bills and VAT the shared segmented tab treatment", () => {
    const billsPage = readFileSync(
      new URL("../../pages/spend/BillsPage.tsx", import.meta.url),
      "utf8",
    );
    const vatPage = readFileSync(
      new URL("../../pages/spend/VatOverviewPage.v3.tsx", import.meta.url),
      "utf8",
    );

    expect(billsPage).toContain("<SegmentedPageTabList");
    expect(vatPage).toContain("<SegmentedPageTabList");
    expect(billsPage).not.toContain("<Tabs");
    expect(vatPage).not.toContain("<Tabs");
    expect(billsPage).not.toContain("<ProductPageTabs");
    expect(vatPage).not.toContain("<ProductPageTabs");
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

  it("matches the Bank Transactions and Invoices segmented treatment", () => {
    const component = readFileSync(
      new URL("./SegmentedPageTabList.tsx", import.meta.url),
      "utf8",
    );
    const css = readFileSync(
      new URL("./segmented-page-tab-list.css", import.meta.url),
      "utf8",
    );

    expect(component).toContain('role="tablist"');
    expect(component).toContain('role="tab"');
    expect(component).toContain("ArrowRight");
    expect(component).toContain("ArrowLeft");
    expect(css).toContain("background: var(--colorsUtilityMajor050)");
    expect(css).toContain("background: var(--colorsUtilityYang100)");
    expect(css).toContain("box-shadow: var(--boxShadow090)");
    expect(css).toContain(".segmented-page-tab-list--index-4");
  });
});
