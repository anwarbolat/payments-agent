// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import CarbonProvider from "carbon-react/lib/components/carbon-provider";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import { describe, expect, it } from "vitest";
import { CopilotEmailDraftCard } from "./CopilotEmailDraftCard";
import { buildPaymentReminderTemplateDraft } from "./invoiceEmailDraft";
import type { CopilotSendOptions } from "./types";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("payment reminder template editor", () => {
  it("shows editable template fields without a recipient or attachment and saves edits", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const actions: { label?: string; options?: CopilotSendOptions }[] = [];
    const messages = [{
      role: "assistant" as const,
      content: "Payment reminder template drafted.",
      workflowStepId: "email-invoice-draft",
      emailDraft: buildPaymentReminderTemplateDraft(),
    }];

    await act(async () => root.render(createElement(CarbonProvider, null,
      createElement(TokensWrapper, null,
        createElement(CopilotEmailDraftCard, {
          messages,
          messageIndex: 0,
          onSend: (label, options) => actions.push({ label, options }),
        }),
      ),
    )));

    expect(host.innerHTML).toContain("sage-copilot-email-draft");
    expect(host.querySelector(".sage-copilot-email-draft")?.getAttribute("aria-label")).toBe("Payment reminder template");
    expect(host.querySelector(".sage-copilot-email-draft__meta")).toBeNull();
    expect(host.querySelector(".sage-copilot-email-draft__attachments")).toBeNull();
    expect(host.querySelector("textarea")?.value).toContain("Dear [Customer name],");
    const save = [...host.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Save template");
    expect(save).toBeDefined();

    const subject = host.querySelector<HTMLInputElement>('input[type="text"]');
    await act(async () => {
      if (!subject) return;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(subject, "Payment reminder: [Invoice number]");
      subject.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => save?.click());

    expect(actions).toHaveLength(1);
    expect(actions[0]?.label).toBe("Save template");
    expect(actions[0]?.options?.emailDraft?.subject).toBe("Payment reminder: [Invoice number]");
    expect(actions[0]?.options?.emailDraft?.kind).toBe("template");

    await act(async () => root.render(createElement(CarbonProvider, null,
      createElement(TokensWrapper, null,
        createElement(CopilotEmailDraftCard, {
          messages: [...messages, { role: "user", content: "Save template" }],
          messageIndex: 0,
          onSend: (label, options) => actions.push({ label, options }),
        }),
      ),
    )));
    expect([...host.querySelectorAll("button")].some((button) => button.textContent?.trim() === "Save template")).toBe(false);
    expect(host.textContent).toContain("Payment reminder: [Invoice number]");

    await act(async () => root.unmount());
    host.remove();
  });
});
