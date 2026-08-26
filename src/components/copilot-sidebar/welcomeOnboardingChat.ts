import {
  ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
  WELCOME_COMPANY_CONFIRMATION_ACTIONS,
} from "../../data/companiesHouseData";
import type { CopilotMessage } from "./types";

export const WELCOME_ONBOARDING_RESPONSE_PRESET =
  "welcome-company-confirmation" as const;

export function buildWelcomeCompanyConfirmationMessage(): CopilotMessage {
  return {
    role: "assistant",
    content: [
      "Great, I'll use that information to personalise your setup. Let's work through it together.",
      "Can you confirm this is your business?",
    ].join("\n\n"),
    workflowStepId: "confirm-onboarding-company",
    companiesHouseProfile: ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
  };
}

export function buildWelcomeCompanyDecisionReply(
  userMessage: string,
): CopilotMessage | null {
  if (userMessage === WELCOME_COMPANY_CONFIRMATION_ACTIONS[0]) {
    return {
      role: "assistant",
      content:
        "Thanks — I've confirmed Rose & Rye Bakery Ltd. I'll use these verified details as we continue personalising your setup.",
      workflowStepId: "onboarding-company-confirmed",
    };
  }

  if (userMessage === WELCOME_COMPANY_CONFIRMATION_ACTIONS[1]) {
    return {
      role: "assistant",
      content:
        "No problem. Tell me the registered company name or company number and I'll look for the right Companies House record.",
      workflowStepId: "onboarding-company-rejected",
    };
  }

  return null;
}
