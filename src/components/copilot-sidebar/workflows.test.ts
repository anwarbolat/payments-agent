import { describe, expect, it } from "vitest";
import {
  buildSeededChatForWorkflow,
  findWorkflowForMessage,
  resolveWorkflowStep,
  startWorkflow,
} from "./workflows";
import {
  ACCEPT_RECOMMENDED_VAT_SCHEME_LABEL,
  APPLY_REVERSE_CHARGE_CHANGES_LABEL,
  ASK_PRIYA_VAT_ACTION_LABEL,
  KEEP_CURRENT_SCHEME_AND_FLAG_LABEL,
  LOG_AS_NEW_INCOME_VAT_ACTION_LABEL,
  REVIEW_VAT_SCHEME_CHANGE_LABEL,
  ASK_ACCOUNTANT_VAT_SCHEME_LABEL,
} from "./constants";

describe("guided create invoice workflow", () => {
  it("asks for invoice details before creating the canvas", () => {
    const workflow = findWorkflowForMessage(
      "/create-invoice Create a sales invoice for a customer.",
    );

    expect(workflow?.id).toBe("create-invoice-guided");

    const opening = workflow
      ? startWorkflow(workflow, "Create a sales invoice for a customer.")
      : null;

    expect(opening).toMatchObject({
      opensCanvas: false,
      assistantMessage: {
        workflowStepId: "ask-invoice-details",
      },
      nextWorkflowState: {
        workflowId: "create-invoice-guided",
        stepIndex: 0,
      },
    });

    const generated = opening?.nextWorkflowState
      ? resolveWorkflowStep(
          opening.nextWorkflowState,
          "Create an invoice for Greenfield Café for 24 croissants and 12 sourdough loaves",
        )
      : null;

    expect(generated).toMatchObject({
      opensCanvas: true,
      assistantMessage: {
        workflowStepId: "show-created-invoice",
        invoiceDocument: {
          invoiceNumber: "SI-2848",
          billTo: {
            name: "Greenfield Café",
            addressLines: ["27 Fossgate", "York", "YO1 9TA"],
          },
          lineItems: [
            {
              description: "Croissants",
              quantity: 24,
              unitPrice: "£2.75",
              amount: "£66.00",
              vatAmount: "£13.20",
            },
            {
              description: "Sourdough loaves",
              quantity: 12,
              unitPrice: "£4.50",
              amount: "£54.00",
              vatAmount: "£10.80",
            },
          ],
          subtotal: "£120.00",
          vatAmount: "£24.00",
          total: "£144.00",
        },
      },
    });
    expect(generated?.assistantMessage?.content).toContain(
      "for Greenfield Café. The total is £144.00 including VAT. Review it",
    );
    expect(generated?.assistantMessage?.content).not.toContain("canvas");
  });
});

describe("focused VAT priority journey", () => {
  it("resolves the two outstanding actions in sequence", () => {
    const seeded = buildSeededChatForWorkflow("outstanding-vat-actions");

    expect(seeded).toMatchObject({
      activeWorkflow: { workflowId: "outstanding-vat-actions", stepIndex: 0 },
      canvasMessageIndex: 0,
      messages: [
        {
          workflowStepId: "show-outstanding-vat-actions",
          outstandingVatActions: { currentAction: "unassigned-payment" },
        },
      ],
    });

    const priyaReply = seeded?.activeWorkflow
      ? resolveWorkflowStep(seeded.activeWorkflow, ASK_PRIYA_VAT_ACTION_LABEL)
      : null;
    expect(priyaReply).toMatchObject({
      assistantMessage: {
        workflowStepId: "unassigned-payment-ask-priya",
        suggestedVatTreatment: { label: "Standard rate (20%)" },
      },
    });
    expect(priyaReply?.assistantMessage?.content).toContain("I recommend logging it");

    const reverseCharge = priyaReply?.nextWorkflowState
      ? resolveWorkflowStep(
          priyaReply.nextWorkflowState,
          `${LOG_AS_NEW_INCOME_VAT_ACTION_LABEL}: Standard rate (20%)`,
        )
      : null;
    expect(reverseCharge).toMatchObject({
      assistantMessage: {
        workflowStepId: "unassigned-payment-log-income",
        outstandingVatActions: { currentAction: "reverse-charge", remainingCount: 1 },
      },
    });

    const completed = reverseCharge?.nextWorkflowState
      ? resolveWorkflowStep(
          reverseCharge.nextWorkflowState,
          APPLY_REVERSE_CHARGE_CHANGES_LABEL,
        )
      : null;
    expect(completed).toMatchObject({
      assistantMessage: {
        workflowStepId: "reverse-charge-apply-changes",
        outstandingVatActions: { remainingCount: 0, reverseChargeApplied: true },
      },
    });
  });

  it("supports both scheme recommendation decisions", () => {
    const seeded = buildSeededChatForWorkflow("vat-scheme-comparison");
    expect(seeded?.messages[0]).toMatchObject({
      workflowStepId: "show-vat-scheme-comparison",
      schemeComparison: { annualSaving: "£1,500 per year" },
    });

    const accepted = seeded?.activeWorkflow
      ? resolveWorkflowStep(
          seeded.activeWorkflow,
          ACCEPT_RECOMMENDED_VAT_SCHEME_LABEL,
        )
      : null;
    const reviewed = accepted?.nextWorkflowState
      ? resolveWorkflowStep(
          accepted.nextWorkflowState,
          REVIEW_VAT_SCHEME_CHANGE_LABEL,
        )
      : null;
    expect(reviewed?.assistantMessage?.workflowStepId).toBe(
      "vat-scheme-review-change",
    );

    const accountant = seeded?.activeWorkflow
      ? resolveWorkflowStep(
          seeded.activeWorkflow,
          ASK_ACCOUNTANT_VAT_SCHEME_LABEL,
        )
      : null;
    const retained = accountant?.nextWorkflowState
      ? resolveWorkflowStep(
          accountant.nextWorkflowState,
          KEEP_CURRENT_SCHEME_AND_FLAG_LABEL,
        )
      : null;
    expect(retained?.assistantMessage?.workflowStepId).toBe(
      "vat-scheme-keep-current",
    );
  });
});
