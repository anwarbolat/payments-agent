import { describe, expect, it } from "vitest";
import { buildWelcomeOnboardingMessage } from "./welcomeOnboardingData";

describe("buildWelcomeOnboardingMessage", () => {
  it("leads with a natural-language summary of selected intents", () => {
    expect(
      buildWelcomeOnboardingMessage(
        "We are a five-person bakery.",
        ["vat", "get-paid", "cash-flow"],
      ),
    ).toBe(
      "I'd like help getting paid faster, staying on top of cash flow, and submitting VAT returns and staying compliant.\n\nWe are a five-person bakery.",
    );
  });

  it("creates a complete message when the optional description is empty", () => {
    expect(buildWelcomeOnboardingMessage("", ["bookkeeping"])).toBe(
      "I'd like help reducing bookkeeping admin.",
    );
  });

  it("formats two selected intents without an Oxford comma", () => {
    expect(buildWelcomeOnboardingMessage("A small bakery.", ["cash-flow", "vat"])).toBe(
      "I'd like help staying on top of cash flow and submitting VAT returns and staying compliant.\n\nA small bakery.",
    );
  });
});
