import { describe, expect, it } from "vitest";
import {
  findWorkflowForMessage,
  resolveWorkflowStep,
  startWorkflow,
} from "./workflows";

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
