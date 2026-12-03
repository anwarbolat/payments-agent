// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import CarbonProvider from "carbon-react/lib/components/carbon-provider";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import { describe, expect, it } from "vitest";
import { AGENT_HUB_CHASE_PROMPT } from "../../data/agentHubComposerSkills";
import { AgentHubComposer } from "./AgentHubComposer";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Home Copilot composer quick actions", () => {
  it("places the overdue chase prompt directly in the ask field", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const sent: string[] = [];

    await act(async () => root.render(createElement(CarbonProvider, null,
      createElement(TokensWrapper, null,
        createElement(AgentHubComposer, {
          variant: "feed-v3",
          onSend: (prompt) => sent.push(prompt),
        }),
      ),
    )));

    const chase = [...host.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Chase");
    expect(chase).toBeDefined();
    await act(async () => chase?.click());

    const askField = host.querySelector<HTMLTextAreaElement>("textarea");
    expect(askField?.value).toBe(AGENT_HUB_CHASE_PROMPT);
    expect(document.activeElement).toBe(askField);
    expect(host.querySelector(".agent-hub-composer-skills__item")).toBeNull();
    expect(document.querySelector(".agent-hub-composer-skills-overlay")).toBeNull();
    expect(sent).toEqual([]);

    await act(async () => root.unmount());
    host.remove();
  });
});
