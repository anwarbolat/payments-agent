import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_HOME_POD_ROSE_VAT_ASK,
  getOutstandingVatPriyaReplyCanvasIndex,
  getPriyaFeedMember,
  hasVatAskPriyaResponse,
  ROSE_HOME_POD_PRIYA_VAT_REPLY,
  OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE,
  OUTSTANDING_VAT_ASK_PRIYA_TASK_ID,
  shouldShowRosePriyaReplyHomeCard,
} from "./vatAskPriyaHandoff";
import { isAccountantHomePodVisibleForTab } from "./accountantHomeFeedData";

describe("vatAskPriyaHandoff", () => {
  it("exposes stable task and chat identifiers", () => {
    expect(OUTSTANDING_VAT_ASK_PRIYA_TASK_ID).toBe("vat-outstanding-actions");
    expect(OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE).toBe("2 outstanding VAT actions");
  });

  it("returns Priya from agent hub feed access", () => {
    expect(getPriyaFeedMember()).toMatchObject({
      id: "priya",
      name: "Priya Sharma",
      src: "/avatars/priya.png",
      initials: "PS",
    });
  });

  it("shows Rose home card only while replied and hides after seen", () => {
    expect(shouldShowRosePriyaReplyHomeCard("idle")).toBe(false);
    expect(shouldShowRosePriyaReplyHomeCard("awaiting")).toBe(false);
    expect(shouldShowRosePriyaReplyHomeCard("replied")).toBe(true);
    expect(shouldShowRosePriyaReplyHomeCard("seen")).toBe(false);
  });

  it("treats replied and seen as having a Priya response for VAT surfaces", () => {
    expect(hasVatAskPriyaResponse("idle")).toBe(false);
    expect(hasVatAskPriyaResponse("awaiting")).toBe(false);
    expect(hasVatAskPriyaResponse("replied")).toBe(true);
    expect(hasVatAskPriyaResponse("seen")).toBe(true);
  });

  it("uses the requested pod copy for accountant and Rose home cards", () => {
    expect(ACCOUNTANT_HOME_POD_ROSE_VAT_ASK).toMatchObject({
      title: "Rose Hudson needs a VAT decision",
      subtitle:
        "Rose & Rye Bakery Ltd — unassigned £4,800.00 from Hartley Events Ltd.",
      ctaLabel: "Review and reply",
      showSteps: false,
      showProgress: false,
    });
    expect(ROSE_HOME_POD_PRIYA_VAT_REPLY).toMatchObject({
      title: "Priya has responded on your VAT return",
      subtitle: "She reviewed the £4,800.00 Hartley Events payment",
      ctaLabel: "Continue review",
      seededWorkflowId: "outstanding-vat-actions",
    });
  });

  it("finds Priya reply canvas index from workflow step metadata", () => {
    expect(
      getOutstandingVatPriyaReplyCanvasIndex([
        { role: "assistant", content: "Start", workflowStepId: "show-outstanding-vat-actions" },
        {
          role: "assistant",
          content: "Priya reply",
          workflowStepId: "unassigned-payment-priya-reply",
        },
      ]),
    ).toBe(1);
  });

  it("maps the accountant Rose VAT ask pod to collaboration and tax tabs", () => {
    expect(isAccountantHomePodVisibleForTab("accountant-rose-vat-ask", "client-collaboration")).toBe(
      true,
    );
    expect(isAccountantHomePodVisibleForTab("accountant-rose-vat-ask", "compliance-tax")).toBe(
      true,
    );
    expect(isAccountantHomePodVisibleForTab("accountant-rose-vat-ask", "bookkeeping")).toBe(false);
  });
});
