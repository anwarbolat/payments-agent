import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROSE_AND_RYE_VAT_RETURN } from "../../data/vatReturnData";
import { VAT_RETURN_BOXES } from "./vatReturnPageData";

function boxAmount(box: number): number {
  const formatted = ROSE_AND_RYE_VAT_RETURN.boxes.find((item) => item.box === box)?.amount;
  return Number((formatted ?? "").replace(/[£,]/g, ""));
}

describe("VAT return breakdown alignment", () => {
  it("uses one shared box list for the VAT page and Copilot canvas", () => {
    expect(VAT_RETURN_BOXES).toEqual(ROSE_AND_RYE_VAT_RETURN.boxes);
  });

  it("renders VatReturnBreakdown in the Copilot VAT canvas", () => {
    const canvas = readFileSync(
      new URL("../../components/copilot-sidebar/CopilotVatReturnCanvas.tsx", import.meta.url),
      "utf8",
    );
    expect(canvas).toContain("<VatReturnBreakdown");
    expect(canvas).not.toContain("sage-copilot-vat-return__boxes");
  });

  it("keeps box 3 and box 5 in arithmetic agreement", () => {
    expect(boxAmount(3)).toBe(boxAmount(1) + boxAmount(2));
    expect(boxAmount(5)).toBe(boxAmount(3) - boxAmount(4));
  });
});
