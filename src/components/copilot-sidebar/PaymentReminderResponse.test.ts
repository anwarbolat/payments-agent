// @vitest-environment happy-dom
import { act, createElement, useState } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import CarbonProvider from "carbon-react/lib/components/carbon-provider";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import PaymentReminderResponse from "./PaymentReminderResponse";
import { isPaymentReviewPrompt, lateFeeBasePence, paymentReminderTotalPence, reminderInvoices, suggestedLateFeePence } from "../../data/paymentReminders";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function findButton(label: string) {
  return [...document.querySelectorAll("button")].find((button) => button.textContent?.trim() === label);
}

function TestConversation() {
  const [sent, setSent] = useState(false);
  const [exchanges, setExchanges] = useState<{ user: string; assistant: string }[]>([]);
  const onAction = (user: string, assistant: string) => setExchanges((previous) => [...previous, { user, assistant }]);
  return createElement("div", null,
    createElement(PaymentReminderResponse, { onSendReminders: () => setSent(true), onAction }),
    sent ? createElement(PaymentReminderResponse, { mode: "result", onAction }) : null,
    ...exchanges.flatMap((exchange, index) => [
      createElement("p", { key: `user-${index}`, "data-test-role": "user" }, exchange.user),
      createElement("p", { key: `assistant-${index}`, "data-test-role": "assistant" }, exchange.assistant),
    ]),
  );
}

describe("payment reminders prototype", () => {
  it("recognises both review prompts without catching unrelated invoice requests", () => {
    expect(isPaymentReviewPrompt("Look up all unpaid sales invoices and calculate the total amount due for payment.")).toBe(true);
    expect(isPaymentReviewPrompt("Review all outstanding sales invoices and calculate the total amount that is due for payment.")).toBe(true);
    expect(isPaymentReviewPrompt("  REVIEW all outstanding sales invoices and calculate the total amount that is due for payment! ")).toBe(true);
    expect(isPaymentReviewPrompt("Create a sales invoice for a customer.")).toBe(false);
  });

  it("keeps the financial summary consistent with the eight invoices", () => {
    expect(reminderInvoices).toHaveLength(8);
    expect(paymentReminderTotalPence).toBe(501980);
    expect(lateFeeBasePence).toBe(329700);
    expect(suggestedLateFeePence).toBe(4946);
  });

  it("opens reminder settings and advances from review to two failed sends", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(createElement(CarbonProvider, null, createElement(TokensWrapper, null, createElement(TestConversation)))));
    expect(document.body.textContent).toContain("£5,019.80");
    expect([...document.querySelectorAll(".payment-reminders__table-wrap thead th")].map((cell) => cell.textContent?.trim())).toEqual([
      "Invoice", "Customer", "Due date", "Days overdue", "Outstanding", "Reminder", "Status",
    ]);
    expect([...document.querySelectorAll(".payment-reminders__table-wrap tbody tr")].every((row) => row.children.length === 7)).toBe(true);
    const reviewStatus = (invoiceId: string) => [...document.querySelectorAll(".payment-reminders__table-wrap tbody tr")]
      .find((row) => row.textContent?.includes(invoiceId))?.lastElementChild?.textContent;
    expect(reviewStatus("SI-3048")).toBe("Reminder scheduled in 1 day");
    expect(reviewStatus("SI-3047")).toBe("Reminder scheduled in 2 days");
    expect(reviewStatus("SI-3042")).toBe("Automatic reminders off");
    expect(document.body.textContent).toContain("Consider late fees");
    expect(findButton("Manage payment reminders")).toBeDefined();

    await act(async () => findButton("Set up late fees")?.click());
    await act(async () => findButton("Apply in prototype")?.click());
    expect(document.body.textContent).toContain("£5,069.26");
    expect(document.querySelector('[data-test-role="user"]')?.textContent).toBe("Set up late fees");
    expect(document.querySelector('[data-test-role="assistant"]')?.textContent).toBe("The proposed late fee is ready to review.");

    await act(async () => findButton("Manage payment reminders")?.click());
    expect(document.body.textContent).toContain("Overdue reminder");
    expect(document.body.textContent).not.toContain("Due reminder");
    expect(document.body.textContent).not.toContain("Exclude customers from reminders");
    expect(document.querySelectorAll(".payment-reminders__schedule-row")).toHaveLength(3);
    expect(findButton("Save")).toBeDefined();
    const overdueSchedule = document.querySelector<HTMLInputElement>('.payment-reminders__schedule-row input[type="checkbox"]');
    expect(overdueSchedule?.checked).toBe(true);
    await act(async () => overdueSchedule?.click());
    expect(overdueSchedule?.checked).toBe(false);
    const legalSchedule = [...document.querySelectorAll<HTMLInputElement>('.payment-reminders__schedule-row input[type="checkbox"]')].at(-1);
    expect(legalSchedule?.checked).toBe(false);
    await act(async () => legalSchedule?.click());
    expect(legalSchedule?.checked).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);
    await act(async () => [...document.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Customise template")?.click());
    expect(document.body.textContent).toContain("Payment reminder email");
    expect([...document.querySelectorAll("fieldset legend")].map((legend) => legend.textContent)).toEqual(expect.arrayContaining(["Email details", "Draft with Copilot"]));
    expect([...document.querySelectorAll("label")].map((label) => label.textContent)).toEqual(expect.arrayContaining(["Chase level", "Length", "Language"]));
    await act(async () => findButton("Close")?.click());
    expect(document.body.textContent).toContain("Manage payment reminders");
    await act(async () => [...document.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Customise template")?.click());
    const subjectLabel = [...document.querySelectorAll("label")].find((label) => label.textContent?.includes("Subject line"));
    const subjectInput = document.getElementById(subjectLabel?.htmlFor ?? "") as HTMLInputElement;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(subjectInput, "Invoice [Invoice number] reminder");
      subjectInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => findButton("Save template")?.click());
    expect([...document.querySelectorAll('[data-test-role="assistant"]')].some((message) => message.textContent === "Reminder template saved.")).toBe(true);
    await act(async () => findButton("Save")?.click());
    expect([...document.querySelectorAll('[data-test-role="assistant"]')].some((message) => message.textContent === "Reminder schedule saved.")).toBe(true);
    expect(reviewStatus("SI-3048")).toBe("Automatic reminders off");
    expect(reviewStatus("SI-3042")).toBe("Reminder scheduled in 4 days");
    await act(async () => findButton("Manage payment reminders")?.click());
    expect(document.querySelector<HTMLInputElement>('.payment-reminders__schedule-row input[type="checkbox"]')?.checked).toBe(false);
    await act(async () => [...document.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Customise template")?.click());
    const savedSubjectLabel = [...document.querySelectorAll("label")].find((label) => label.textContent?.includes("Subject line"));
    expect((document.getElementById(savedSubjectLabel?.htmlFor ?? "") as HTMLInputElement).value).toBe("Invoice [Invoice number] reminder");
    await act(async () => findButton("Close")?.click());
    await act(async () => findButton("Cancel")?.click());

    await act(async () => findButton("Send 8 payment reminders")?.click());
    expect(document.querySelectorAll(".payment-reminders__response")).toHaveLength(2);
    expect(document.querySelectorAll(".payment-reminders__response")[0]?.textContent).toContain("Eight unpaid sales invoices");
    expect(document.querySelectorAll(".payment-reminders__response")[1]?.querySelector("h2")?.textContent).toBe("6 payment reminders sent successfully");
    expect(document.querySelectorAll(".payment-reminders__response")[1]?.textContent).not.toContain("You have 8 unpaid sales invoices");
    expect(document.querySelector(".payment-reminders__failure-table [data-component='flat-table']")).not.toBeNull();
    expect(findButton("Back to invoices")).toBeUndefined();
    expect(document.body.textContent).toContain("6 payment reminders sent successfully");
    expect(document.body.textContent).toContain("2 emails failed to send");
    expect([...document.querySelectorAll("button")].filter((button) => button.textContent?.trim() === "Resolve")).toHaveLength(2);
    expect(findButton("Send 2 payment reminders")?.disabled).toBe(false);
    await act(async () => findButton("Send 2 payment reminders")?.click());
    expect([...document.querySelectorAll('[data-test-role="assistant"]')].at(-1)?.textContent).toContain("2 email issues still need to be resolved");
    expect(findButton("Send 2 payment reminders")?.disabled).toBe(false);

    await act(async () => [...document.querySelectorAll("button")].filter((button) => button.textContent?.trim() === "Resolve")[1]?.click());
    const providerDialog = document.querySelector('[role="dialog"]');
    expect(providerDialog?.textContent).toContain("Resolve");
    expect(providerDialog?.textContent).toContain("Choose provider");
    expect(providerDialog?.textContent).toContain("Invoice SI-3046 for Briarfield Design");
    expect(providerDialog?.textContent).not.toContain("Customer email address");
    expect(findButton("Configure")).toBeDefined();
    expect(providerDialog?.querySelector('[aria-invalid="true"]')).toBeNull();
    expect(findButton("Configure")?.disabled).toBe(true);
    await act(async () => providerDialog?.querySelector<HTMLInputElement>('input[type="radio"][value="MAPI"]')?.click());
    expect(findButton("Configure")?.disabled).toBe(false);
    await act(async () => findButton("Configure")?.click());
    expect(document.body.textContent).toContain("6 payment reminders sent successfully");
    expect(document.body.textContent).toContain("1 corrected and ready");
    expect([...document.querySelectorAll('[data-test-role="assistant"]')].some((message) => message.textContent === "Issue resolved. Reminder ready to send.")).toBe(true);
    expect([...document.querySelectorAll("button")].filter((button) => button.textContent?.trim() === "Resolve")).toHaveLength(2);

    await act(async () => [...document.querySelectorAll("button")].filter((button) => button.textContent?.trim() === "Resolve")[1]?.click());
    expect(document.querySelector<HTMLInputElement>('input[type="radio"][value="MAPI"]')?.checked).toBe(true);
    await act(async () => findButton("Cancel")?.click());

    await act(async () => findButton("Resolve")?.click());
    const addressDialog = document.querySelector('[role="dialog"]');
    expect(addressDialog?.textContent).toContain("Invoice SI-3047 for West Quay Printworks");
    expect(addressDialog?.textContent).toContain("Email is missing");
    expect(addressDialog?.textContent).not.toContain("Choose provider");
    expect(findButton("Configure")).toBeUndefined();
    const emailLabel = [...document.querySelectorAll("label")].find((label) => label.textContent?.includes("Customer email address"));
    const emailInput = document.getElementById(emailLabel?.htmlFor ?? "") as HTMLInputElement;
    expect(emailInput).toBeDefined();
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(emailInput, "accounts@westquay.example");
      emailInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => findButton("Save")?.click());
    expect(document.body.textContent).toContain("Both failed reminders are ready to send");
    expect([...document.querySelectorAll("button")].filter((button) => button.textContent?.trim() === "Resolve")).toHaveLength(2);
    expect(findButton("Send 2 payment reminders")?.disabled).toBe(false);
    expect(document.querySelectorAll(".payment-reminders__response")).toHaveLength(2);
    await act(async () => findButton("Send 2 payment reminders")?.click());
    expect(findButton("Send 2 payment reminders")?.disabled).toBe(true);
    expect([...document.querySelectorAll(".payment-reminders__failure-table tbody tr")].every((row) => row.textContent?.includes("Sent"))).toBe(true);
    expect([...document.querySelectorAll("button")].filter((button) => button.textContent?.trim() === "Resolve")).toHaveLength(2);
    expect(document.querySelectorAll(".payment-reminders__response")).toHaveLength(2);
    expect([...document.querySelectorAll('[data-test-role="user"]')].at(-1)?.textContent).toBe("Send 2 payment reminders");
    expect([...document.querySelectorAll('[data-test-role="assistant"]')].at(-1)?.textContent).toContain("All payment reminders sent successfully");

    expect(findButton("Manage payment reminders")).toBeDefined();

    await act(async () => root.unmount());
    host.remove();
  });
});
