// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import CarbonProvider from "carbon-react/lib/components/carbon-provider";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import OverdueChaseResponse from "./OverdueChaseResponse";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("overdue invoice chase response", () => {
  it("shows the three invoices in a Carbon table and sends the selected action", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const sent: string[] = [];

    await act(async () => root.render(createElement(CarbonProvider, null,
      createElement(TokensWrapper, null,
        createElement(OverdueChaseResponse, { onSend: (message) => sent.push(message) }),
      ),
    )));

    expect(host.querySelector(".overdue-chase__table [data-component='flat-table']")).not.toBeNull();
    expect([...host.querySelectorAll("thead th")].map((cell) => cell.textContent?.trim())).toEqual([
      "Customer", "Invoice number", "Due date", "Amount", "Actions",
    ]);
    const rows = [...host.querySelectorAll("tbody tr")];
    expect(rows).toHaveLength(3);
    expect(rows.map((row) => row.querySelector("th")?.textContent)).toEqual(["Savory Sweets", "Whisk & Whip", "The Cookie Jar"]);
    expect([...host.querySelectorAll("tbody tr td:nth-child(3)")].every((cell) => /^\d{2} [A-Z][a-z]{2} \d{4}$/.test(cell.textContent?.trim() ?? ""))).toBe(true);
    expect(host.querySelector("tbody")?.textContent).not.toMatch(/days overdue/);
    expect(host.textContent).toContain("£675.75");
    expect(host.textContent).not.toContain("Today, 8:20 am");

    const rowAction = [...host.querySelectorAll("button")].find((button) => button.getAttribute("aria-label")?.includes("Savory Sweets"));
    await act(async () => rowAction?.click());
    expect(sent).toEqual(["Chase invoice SI-521"]);

    const batchAction = [...host.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Send 3 payment reminders");
    expect(batchAction?.disabled).toBe(false);
    await act(async () => batchAction?.click());
    expect(sent).toEqual(["Chase invoice SI-521", "Send 3 payment reminders"]);
    expect(batchAction?.disabled).toBe(true);

    await act(async () => root.unmount());
    host.remove();
  });
});
