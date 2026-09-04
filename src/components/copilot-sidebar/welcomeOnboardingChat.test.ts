import { describe, expect, it } from "vitest";
import {
  WELCOME_BANK_CONNECTION_ACTIONS,
  WELCOME_COMPANY_CONFIRMATION_ACTIONS,
  WELCOME_POST_BANK_ACTIONS,
} from "../../data/companiesHouseData";
import {
  buildWelcomeBankConnectedMessage,
  buildWelcomeBankConnectionMessage,
  buildWelcomeBankImportedMessage,
  buildWelcomeBankImportingMessage,
  buildWelcomeCompanyConfirmationMessage,
  buildWelcomeCompanyDecisionReply,
  buildWelcomeInvoiceTemplateMessage,
  buildWelcomeOnboardingFollowUp,
  hasWelcomeInvoiceStyleFlow,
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
    expect(message.messageSources).toHaveLength(2);
    expect(message.canvasTitle).toBeUndefined();
  });

  it("offers a Barclays connection with Experian as the only source after company confirmation", () => {
    const message = buildWelcomeCompanyDecisionReply(
      WELCOME_COMPANY_CONFIRMATION_ACTIONS[0],
    );

    expect(message?.workflowStepId).toBe("confirm-onboarding-bank");
    expect(message?.suggestedBankConnection).toMatchObject({
      institution: "Barclays",
      accountName: "Barclays Business Current",
      accountNumber: "•••• 4821",
    });
    expect(message?.messageSources).toEqual([
      expect.objectContaining({ id: "experian", name: "Experian" }),
    ]);
    expect(message?.canvasTitle).toBeUndefined();
  });

  it("keeps a text-only reply when the company is rejected", () => {
    const message = buildWelcomeCompanyDecisionReply(
      WELCOME_COMPANY_CONFIRMATION_ACTIONS[1],
    );

    expect(message?.workflowStepId).toBe("onboarding-company-rejected");
    expect(message?.suggestedBankConnection).toBeUndefined();
    expect(message?.canvasTitle).toBeUndefined();
  });

  it("opens a waiting state when Connect to Barclays is chosen", () => {
    const prior = [
      buildWelcomeCompanyConfirmationMessage(),
      buildWelcomeBankConnectionMessage(),
    ];
    const message = buildWelcomeOnboardingFollowUp(
      WELCOME_BANK_CONNECTION_ACTIONS[0],
      prior,
    );

    expect(message?.workflowStepId).toBe("onboarding-bank-waiting");
    expect(message?.suggestedBankConnection?.institution).toBe("Barclays");
  });

  it.each([
    [WELCOME_BANK_CONNECTION_ACTIONS[1], "onboarding-bank-choose-another"],
    [WELCOME_BANK_CONNECTION_ACTIONS[2], "onboarding-bank-need-account"],
  ])("builds a bank follow-up reply for %s", (action, stepId) => {
    const prior = [
      buildWelcomeCompanyConfirmationMessage(),
      buildWelcomeBankConnectionMessage(),
    ];
    const message = buildWelcomeOnboardingFollowUp(action, prior);

    expect(message?.workflowStepId).toBe(stepId);
    expect(message?.canvasTitle).toBeUndefined();
  });

  it("builds connected, importing, and imported status messages with the bank account attached", () => {
    expect(buildWelcomeBankConnectedMessage()).toMatchObject({
      workflowStepId: "onboarding-bank-connected",
      suggestedBankConnection: expect.objectContaining({ institution: "Barclays" }),
    });
    expect(buildWelcomeBankImportingMessage()).toMatchObject({
      workflowStepId: "onboarding-bank-importing",
      suggestedBankConnection: expect.objectContaining({ institution: "Barclays" }),
    });
    expect(buildWelcomeBankImportedMessage()).toMatchObject({
      workflowStepId: "onboarding-bank-imported",
      suggestedBankConnection: expect.objectContaining({ institution: "Barclays" }),
    });
  });

  it("opens an invoice template reply with Companies House and website sources after bank import", () => {
    const prior = [
      buildWelcomeCompanyConfirmationMessage(),
      buildWelcomeBankConnectionMessage(),
      buildWelcomeBankImportedMessage(),
    ];
    const message = buildWelcomeOnboardingFollowUp(
      WELCOME_POST_BANK_ACTIONS[0],
      prior,
    );

    expect(message).toEqual(buildWelcomeInvoiceTemplateMessage());
    expect(message?.canvasTitle).toBe("Here is a preview of your invoice");
    expect(message?.invoiceTemplatePreview).toBe(true);
    expect(message?.messageSources).toEqual([
      expect.objectContaining({ id: "companies-house", name: "Companies House" }),
      expect.objectContaining({ id: "rose-and-rye-website", name: "roseryebakery.co.uk" }),
    ]);
    expect(message?.content).toContain("Kyle");
    expect(message?.content).toContain("roseryebakery.co.uk");
  });

  it("confirms when Use this style is chosen for the invoice template", () => {
    const prior = [
      buildWelcomeCompanyConfirmationMessage(),
      buildWelcomeInvoiceTemplateMessage(),
    ];
    const message = buildWelcomeOnboardingFollowUp("Use this style", prior);

    expect(message?.workflowStepId).toBe("onboarding-invoice-style-saved");
    expect(message?.content).toContain("saved this invoice style");
  });

  it("opens the colour picker reply when Pick a different colour is chosen", () => {
    const prior = [
      buildWelcomeCompanyConfirmationMessage(),
      buildWelcomeInvoiceTemplateMessage(),
    ];
    const message = buildWelcomeOnboardingFollowUp(
      "Pick a different colour",
      prior,
    );

    expect(message?.workflowStepId).toBe("onboarding-invoice-colour-pick");
    expect(message?.content).toContain("pick a colour");
  });

  it("opens the colour picker from the setup guide invoice seed without company confirmation", () => {
    const prior = [buildWelcomeInvoiceTemplateMessage()];

    expect(hasWelcomeInvoiceStyleFlow(prior)).toBe(true);
    expect(
      buildWelcomeOnboardingFollowUp("Pick a different colour", prior)
        ?.workflowStepId,
    ).toBe("onboarding-invoice-colour-pick");
  });

  it("replies when See transactions is chosen after bank import", () => {
    const prior = [
      buildWelcomeCompanyConfirmationMessage(),
      buildWelcomeBankImportedMessage(),
    ];
    const message = buildWelcomeOnboardingFollowUp(
      WELCOME_POST_BANK_ACTIONS[1],
      prior,
    );

    expect(message?.workflowStepId).toBe("onboarding-see-transactions");
    expect(message?.canvasTitle).toBeUndefined();
  });
});
