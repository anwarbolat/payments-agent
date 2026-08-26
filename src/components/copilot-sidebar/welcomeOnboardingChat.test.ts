import { describe, expect, it } from "vitest";
import { WELCOME_COMPANY_CONFIRMATION_ACTIONS } from "../../data/companiesHouseData";
import {
  buildWelcomeCompanyConfirmationMessage,
  buildWelcomeCompanyDecisionReply,
} from "./welcomeOnboardingChat";

describe("welcome onboarding chat", () => {
  it("builds a Companies House confirmation response without canvas data", () => {
    const message = buildWelcomeCompanyConfirmationMessage();

    expect(message.content).toBe(
      "Great, I'll use that information to personalise your setup. Let's work through it together.\n\nCan you confirm this is your business?",
    );
    expect(message.companiesHouseProfile).toMatchObject({
      name: "Rose & Rye Bakery Ltd",
      number: "12345678",
      status: "Active",
    });
    expect(message.canvasTitle).toBeUndefined();
  });

  it.each([
    [WELCOME_COMPANY_CONFIRMATION_ACTIONS[0], "onboarding-company-confirmed"],
    [WELCOME_COMPANY_CONFIRMATION_ACTIONS[1], "onboarding-company-rejected"],
  ])("builds a text-only reply for %s", (action, stepId) => {
    const message = buildWelcomeCompanyDecisionReply(action);

    expect(message?.workflowStepId).toBe(stepId);
    expect(message?.canvasTitle).toBeUndefined();
  });
});
