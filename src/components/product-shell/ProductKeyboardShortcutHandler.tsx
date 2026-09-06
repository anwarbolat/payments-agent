import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import {
  SHORTCUT_COMMANDS,
  chordsMatch,
  chordFromEvent,
  getShortcut,
} from "../../utils/keyboardShortcuts";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";

function isTypingTarget(target: EventTarget | null) {
  const element = target instanceof HTMLElement ? target : null;
  return Boolean(element?.closest("input, textarea, select, [contenteditable='true']"));
}

/** Registers app-wide shortcut behavior in one place so settings changes apply immediately. */
export default function ProductKeyboardShortcutHandler() {
  const navigate = useNavigate();
  const { assignments } = useKeyboardShortcuts();
  const { openNewChat } = useAskSageCopilot();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector(".keyboard-shortcuts__overlay")) return;
      if (event.repeat || event.defaultPrevented) return;
      const chord = chordFromEvent(event);
      if (!chord) return;

      const command = SHORTCUT_COMMANDS.find((candidate) =>
        chordsMatch(getShortcut(candidate, assignments), chord),
      );
      if (!command) return;

      // Search and Copilot intentionally work while a user is typing; route changes do not.
      if (isTypingTarget(event.target) && command.id !== "open-search" && command.id !== "open-copilot") {
        return;
      }

      event.preventDefault();
      switch (command.id) {
        case "open-search":
          window.dispatchEvent(new Event("sage:focus-universal-search"));
          break;
        case "open-copilot":
          openNewChat();
          navigate(PRODUCT_SHELL_ROUTES.businessFeed);
          break;
        case "open-shortcuts":
          navigate("/settings/keyboard-shortcuts");
          break;
        case "go-settings":
          navigate("/settings/preferences");
          break;
        case "go-home":
          navigate(PRODUCT_SHELL_ROUTES.businessFeed);
          break;
        case "go-invoices":
          navigate(PRODUCT_SHELL_ROUTES.invoices);
          break;
        case "go-bills":
          navigate(PRODUCT_SHELL_ROUTES.bills);
          break;
        case "go-bank":
          navigate(PRODUCT_SHELL_ROUTES.banking);
          break;
        case "go-vat":
          navigate(PRODUCT_SHELL_ROUTES.vat);
          break;
        case "go-reports":
          navigate(PRODUCT_SHELL_ROUTES.reports);
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [assignments, navigate, openNewChat]);

  return null;
}
