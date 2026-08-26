import { describe, expect, it } from "vitest";
import { buildWelcomeOnboardingMessage } from "./welcomeOnboardingData";

describe("buildWelcomeOnboardingMessage", () => {
  it("puts the selected intents in a second paragraph in display order", () => {
    expect(
      buildWelcomeOnboardingMessage(
        "We are a five-person bakery.",
        ["vat", "get-paid", "cash-flow"],
      ),
    ).toBe(
      "We are a five-person bakery.\n\nI also want to get paid faster, manage cash flow, and prepare for VAT.",
    );
  });

  it("creates a complete message when the optional description is empty", () => {
    expect(buildWelcomeOnboardingMessage("", ["bookkeeping"])).toBe(
      "I also want to simplify bookkeeping.",
    );
  });

  it("formats two selected intents without an Oxford comma", () => {
    expect(buildWelcomeOnboardingMessage("A small bakery.", ["cash-flow", "vat"])).toBe(
      "A small bakery.\n\nI also want to manage cash flow and prepare for VAT.",
    );
  });
});
