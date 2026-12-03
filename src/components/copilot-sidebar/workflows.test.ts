import { describe, expect, it } from "vitest";
import {
  buildOutstandingVatHandoffSeededState,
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
  RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL,
  REVIEW_VAT_SCHEME_CHANGE_LABEL,
  ASK_ACCOUNTANT_VAT_SCHEME_LABEL,
  PROFIT_TREND_WHY_LABEL,
} from "./constants";
import { PROFIT_TREND_USER_PROMPT } from "../../data/profitTrendMockData";

describe("guided create invoice workflow", () => {
  it("no longer matches generic create-invoice prompts (form flow handles them)", () => {
    const workflow = findWorkflowForMessage(
      "/create-invoice Create a sales invoice for a customer.",
    );

    expect(workflow?.id).not.toBe("create-invoice-guided");
    expect(workflow).toBeUndefined();
  });

  it("still builds a draft invoice when given line-item details (parser retained)", () => {
    const generated = resolveWorkflowStep(
      {
        workflowId: "create-invoice-guided",
        stepIndex: 0,
      },
      "Create an invoice for Greenfield Café for 24 croissants and 12 sourdough loaves",
    );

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
  it("seeds Priya reply with canvas already open for Rose", () => {
    const seeded = buildOutstandingVatHandoffSeededState("replied");

    expect(seeded?.messages).toHaveLength(3);
    expect(seeded?.messages[2]?.workflowStepId).toBe("unassigned-payment-priya-reply");
    expect(seeded?.canvasMessageIndex).toBe(2);
    expect(seeded?.messages[2]?.suggestedVatTreatment?.label).toBe("Standard rate (20%)");
  });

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

    const askPriya = seeded?.activeWorkflow
      ? resolveWorkflowStep(seeded.activeWorkflow, ASK_PRIYA_VAT_ACTION_LABEL)
      : null;
    expect(askPriya).toMatchObject({
      opensCanvas: false,
      assistantMessage: {
        workflowStepId: "unassigned-payment-ask-priya",
        showAwaitingAccountantTile: true,
      },
    });
    expect(askPriya?.assistantMessage?.cardTitle).toBeUndefined();
    expect(askPriya?.assistantMessage?.content).toContain("sent your question to Priya");

    const priyaReply = askPriya?.nextWorkflowState
      ? resolveWorkflowStep(
          askPriya.nextWorkflowState,
          RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL,
        )
      : null;
    expect(priyaReply).toMatchObject({
      opensCanvas: false,
      assistantMessage: {
        workflowStepId: "unassigned-payment-priya-reply",
        suggestedVatTreatment: { label: "Standard rate (20%)" },
      },
    });
    expect(priyaReply?.assistantMessage?.content).toContain("I recommend logging it at");

    const logIncomeWithoutAsk = seeded?.activeWorkflow
      ? resolveWorkflowStep(
          seeded.activeWorkflow,
          `${LOG_AS_NEW_INCOME_VAT_ACTION_LABEL}: Standard rate (20%)`,
        )
      : null;
    expect(logIncomeWithoutAsk?.assistantMessage?.workflowStepId).toBe(
      "unassigned-payment-log-income",
    );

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

describe("chase overdue invoices workflow", () => {
  it("shows sorted overdue invoices in the chat", () => {
    const workflow = findWorkflowForMessage(
      "List all overdue sales invoices. Sort by amount and days late, then draft a friendly chase email for the largest balance first",
    );

    expect(workflow?.id).toBe("chase-overdue-invoices");

    const opening = workflow
      ? startWorkflow(
          workflow,
          "List all overdue sales invoices. Sort by amount and days late, then draft a friendly chase email for the largest balance first",
        )
      : null;

    expect(opening).toMatchObject({
      opensCanvas: false,
      assistantMessage: {
        workflowStepId: "show-overdue-invoices",
        totalRecords: 3,
      },
    });
    expect(opening?.assistantMessage?.invoices?.[0]?.customer).toBe("Savory Sweets");
    expect(opening?.assistantMessage?.cardTitle).toBeUndefined();
    expect(opening?.assistantMessage?.cardTimestamp).toBeUndefined();

    const drafted = opening?.nextWorkflowState
      ? resolveWorkflowStep(opening.nextWorkflowState, "Draft payment reminder template")
      : null;
    expect(drafted?.assistantMessage?.workflowStepId).toBe("email-invoice-draft");
    expect(drafted?.assistantMessage?.content).toContain("Payment reminder template drafted");
    expect(drafted?.assistantMessage?.emailDraft).toMatchObject({
      kind: "template",
      subject: "Overdue invoice [Invoice number]",
      body: "Dear [Customer name],\n\nInvoice [Invoice number] for [Invoice amount] is overdue. The outstanding balance was due on [Due date]. Please arrange payment at your earliest convenience. If you have already paid, please disregard this reminder.\n\nRegards,\nNorthbridge Design",
    });
    expect(drafted?.assistantMessage?.emailDraft?.attachmentName).toBeUndefined();

    const saved = drafted?.nextWorkflowState
      ? resolveWorkflowStep(drafted.nextWorkflowState, "Save template")
      : null;
    expect(saved?.assistantMessage?.content).toBe("Payment reminder template saved for this conversation.");
    expect(saved?.assistantMessage?.workflowStepId).toBe("payment-reminder-template-saved");
  });

  it("drafts a generic reminder after the chase quick pick", () => {
    const workflow = findWorkflowForMessage("Chase overdue invoices");
    const opening = workflow ? startWorkflow(workflow, "Chase overdue invoices") : null;
    const afterSelection = opening?.nextWorkflowState
      ? resolveWorkflowStep(opening.nextWorkflowState, "Chase invoices SI-521, SI-482")
      : null;

    expect(afterSelection?.opensQuickPick?.id).toBe("chase-overdue-questions");
    expect(afterSelection?.nextWorkflowState?.chaseInvoiceIds).toEqual([
      "SI-521",
      "SI-482",
    ]);

    const afterQuickPick = afterSelection?.nextWorkflowState
      ? resolveWorkflowStep(
          afterSelection.nextWorkflowState,
          "Q: How would you like to chase these customers?\nA: One email covering all overdue invoices\n\nQ: Should I mention anything else in the reminder?\nA: No — keep it standard",
        )
      : null;

    expect(afterQuickPick?.assistantMessage?.workflowStepId).toBe("email-invoice-draft");
    expect(afterQuickPick?.assistantMessage?.emailDraft?.recipientEmail).toBe(
      "accounts@savorysweets.co.uk; ellie.turner@whiskandwhip.co.uk",
    );
    expect(afterQuickPick?.assistantMessage?.content).toMatch(/2 invoices you selected/i);
  });

  it("opens a personalised draft for a row action without asking for chase style", () => {
    const workflow = findWorkflowForMessage("Chase overdue invoices");
    const opening = workflow ? startWorkflow(workflow, "Chase overdue invoices") : null;
    const draft = opening?.nextWorkflowState
      ? resolveWorkflowStep(opening.nextWorkflowState, "Chase invoice SI-521")
      : null;

    expect(draft?.opensQuickPick).toBeUndefined();
    expect(draft?.assistantMessage?.workflowStepId).toBe("email-invoice-draft");
    expect(draft?.assistantMessage?.emailDraft?.recipientEmail).toBe("accounts@savorysweets.co.uk");
    expect(draft?.nextWorkflowState?.chaseInvoiceIds).toEqual(["SI-521"]);

    const sent = draft?.nextWorkflowState
      ? resolveWorkflowStep(draft.nextWorkflowState, "Send email")
      : null;
    expect(sent?.assistantMessage?.content).toContain("Reminder sent to Savory Sweets");

    const nextDraft = sent?.nextWorkflowState
      ? resolveWorkflowStep(sent.nextWorkflowState, "Chase invoice SI-482")
      : null;
    expect(nextDraft?.opensQuickPick).toBeUndefined();
    expect(nextDraft?.assistantMessage?.emailDraft?.recipientEmail).toBe("ellie.turner@whiskandwhip.co.uk");
  });

  it("hands the daily brief chase chip into the overdue chase workflow", () => {
    const seeded = buildSeededChatForWorkflow("daily-health-brief");

    const chaseStep = seeded?.activeWorkflow
      ? resolveWorkflowStep(seeded.activeWorkflow, "Chase overdue invoices")
      : null;

    expect(chaseStep?.opensCanvas).toBe(false);
    expect(chaseStep?.nextWorkflowState).toEqual({
      workflowId: "chase-overdue-invoices",
      stepIndex: 0,
    });
    expect(chaseStep?.assistantMessage?.workflowStepId).toBe("show-overdue-invoices");
  });
});

describe("profit trend 6-month workflow", () => {
  it("matches the hardcoded profit question and returns an inline chart answer", () => {
    const workflow = findWorkflowForMessage(PROFIT_TREND_USER_PROMPT);
    expect(workflow?.id).toBe("profit-trend-6-months");

    const started = startWorkflow(workflow!, PROFIT_TREND_USER_PROMPT);
    expect(started?.opensCanvas).toBe(false);
    expect(started?.assistantMessage).toMatchObject({
      workflowStepId: "show-profit-trend",
      profitTrend: { variant: "initial" },
    });
  });

  it("returns the income/expense breakdown for the why follow-up", () => {
    const followUp = resolveWorkflowStep(
      { workflowId: "profit-trend-6-months", stepIndex: 0 },
      PROFIT_TREND_WHY_LABEL,
    );

    expect(followUp?.opensCanvas).toBe(false);
    expect(followUp?.assistantMessage).toMatchObject({
      workflowStepId: "explain-profit-increase",
      profitTrend: { variant: "follow-up" },
    });
  });
});
