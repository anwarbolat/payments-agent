// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { CopilotMessageActions } from "./CopilotMessageActions";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Copilot message feedback", () => {
  it("offers mutually exclusive Like and Dislike controls for custom response cards", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    await act(async () => root.render(createElement(CopilotMessageActions, {
      message: { role: "assistant", content: "" },
      feedbackOnly: true,
    })));

    const like = host.querySelector<HTMLButtonElement>('[aria-label="Good response"]');
    const dislike = host.querySelector<HTMLButtonElement>('[aria-label="Poor response"]');
    expect(host.querySelector('[aria-label="Copy response"]')).toBeNull();
    expect(like?.getAttribute("aria-pressed")).toBe("false");
    expect(dislike?.getAttribute("aria-pressed")).toBe("false");

    await act(async () => like?.click());
    expect(like?.getAttribute("aria-pressed")).toBe("true");
    expect(dislike?.getAttribute("aria-pressed")).toBe("false");

    await act(async () => dislike?.click());
    expect(like?.getAttribute("aria-pressed")).toBe("false");
    expect(dislike?.getAttribute("aria-pressed")).toBe("true");

    await act(async () => dislike?.click());
    expect(dislike?.getAttribute("aria-pressed")).toBe("false");

    await act(async () => root.unmount());
    host.remove();
  });
});
