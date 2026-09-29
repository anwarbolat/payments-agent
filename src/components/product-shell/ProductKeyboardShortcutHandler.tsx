import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import {
  SHORTCUT_COMMANDS,
  SHORTCUT_NAVIGATION_ROUTES,
  chordsMatch,
  chordFromEvent,
  getShortcut,
  type ShortcutCommandId,
} from "../../utils/keyboardShortcuts";

function isTypingTarget(target: EventTarget | null) {
  const element = target instanceof HTMLElement ? target : null;
  return Boolean(element?.closest("input, textarea, select, [contenteditable='true']"));
}

function isNavigationShortcut(commandId: ShortcutCommandId) {
  return commandId in SHORTCUT_NAVIGATION_ROUTES;
}

/** Registers app-wide shortcut behavior in one place so settings changes apply immediately. */
export default function ProductKeyboardShortcutHandler() {
  const navigate = useNavigate();
  const { assignments } = useKeyboardShortcuts();
  const { openNewChat, setCopilotPresentation, view } = useAskSageCopilot();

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
          // Closed → open docked beside the page. Already open → new chat in place.
          if (view !== "chat") {
            setCopilotPresentation("docked");
          }
          openNewChat();
          break;
        case "open-shortcuts":
          navigate("/settings/keyboard-shortcuts");
          break;
        case "share-idea":
          window.dispatchEvent(new Event("sage:share-idea"));
          break;
        case "toggle-focus-mode":
          window.dispatchEvent(new Event("sage:toggle-focus-mode"));
          break;
        default: {
          if (!isNavigationShortcut(command.id)) break;
          const route = SHORTCUT_NAVIGATION_ROUTES[command.id];
          if (route) navigate(route);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [assignments, navigate, openNewChat, setCopilotPresentation, view]);

  return null;
}
