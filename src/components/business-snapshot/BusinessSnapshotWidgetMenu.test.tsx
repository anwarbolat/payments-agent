// @vitest-environment happy-dom

import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AgentHubComposerProvider, useAgentHubComposerContext } from "../agent-hub/agentHubComposerContext";
import BusinessSnapshotWidgetMenu from "./BusinessSnapshotWidgetMenu";

vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("carbon-react/lib/components/action-popover", () => ({
  ActionPopover: ({
    children,
    renderButton,
  }: {
    children: ReactNode;
    renderButton: (props: {
      tabIndex: number;
      "data-element": string;
      ariaAttributes: {
        "aria-expanded": string;
        "aria-haspopup": string;
      };
    }) => ReactNode;
  }) => (
    <div>
      {renderButton({
        tabIndex: 0,
        "data-element": "action-popover-button",
        ariaAttributes: {
          "aria-expanded": "true",
          "aria-haspopup": "true",
        },
      })}
      {children}
    </div>
  ),
  ActionPopoverItem: ({
    children,
    onClick,
  }: {
    children: ReactNode;
    onClick?: () => void;
  }) => <button onClick={onClick}>{children}</button>,
}));

vi.mock("../product-shell/ShellIcon", () => ({
  default: () => <span aria-hidden="true" />,
}));

function ComposerContextProbe() {
  const composerContext = useAgentHubComposerContext();
  const pill = composerContext?.contextPills[0];

  return (
    <output data-testid="composer-context">
      {pill ? `${pill.label}|${pill.subtitle}|${composerContext?.contextPills.length}` : "empty"}
    </output>
  );
}

describe("BusinessSnapshotWidgetMenu", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("adds the widget to Copilot once as business snapshot context", () => {
    act(() => {
      root.render(
        <AgentHubComposerProvider>
          <BusinessSnapshotWidgetMenu
            title="Cash now and forecast"
            menuActionLabel="See cash drivers and options"
            menuActionHref="/bank/transactions"
          />
          <ComposerContextProbe />
        </AgentHubComposerProvider>,
      );
    });

    const addToCopilotButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Add to Copilot",
    );

    expect(addToCopilotButton).toBeDefined();

    act(() => addToCopilotButton?.click());
    expect(container.querySelector('[data-testid="composer-context"]')?.textContent).toBe(
      "Cash now and forecast|Business snapshot|1",
    );

    act(() => addToCopilotButton?.click());
    expect(container.querySelector('[data-testid="composer-context"]')?.textContent).toBe(
      "Cash now and forecast|Business snapshot|1",
    );
  });
});
