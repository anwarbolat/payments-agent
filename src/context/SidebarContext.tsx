import { createContext } from "react";
import type { CopilotChatScenario } from "../components/copilot-sidebar/types";

export type SidebarMode = "chat" | "insights" | null;

export type { CopilotChatScenario };

export const SidebarContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  sidebarMode: SidebarMode;
  setSidebarMode: (mode: SidebarMode) => void;
  chatScenario: CopilotChatScenario | null;
  setChatScenario: (scenario: CopilotChatScenario | null) => void;
}>({
  open: false,
  setOpen: () => {},
  sidebarMode: null,
  setSidebarMode: () => {},
  chatScenario: null,
  setChatScenario: () => {},
});
