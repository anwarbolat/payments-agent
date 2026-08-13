import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("VAT submission flow", () => {
  const vatPage = readFileSync(new URL("./VatPage.v3.tsx", import.meta.url), "utf8");

  it("uses a page-level loading state for the longer prototype submission", () => {
    expect(vatPage).toContain("PROTOTYPE_SUBMISSION_DELAY_MS = 3200");
    expect(vatPage).toContain('submissionState === "submitting"');
    expect(vatPage).toContain('className="vat-page-v3__loading-state"');
  });

  it("places confirmation before the three summary tiles", () => {
    expect(vatPage.indexOf("<VatSubmissionSuccess")).toBeGreaterThan(-1);
    expect(vatPage.indexOf("<VatSubmissionSuccess")).toBeLessThan(
      vatPage.indexOf("<VatSummaryCards"),
    );
  });
});
