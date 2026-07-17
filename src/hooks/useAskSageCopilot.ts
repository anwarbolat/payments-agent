import { useContext } from "react";
import { AskSageCopilotContext } from "../context/AskSageCopilotContext";

export function useAskSageCopilot() {
  const context = useContext(AskSageCopilotContext);

  if (!context) {
    throw new Error("useAskSageCopilot must be used within AskSageCopilotProvider");
  }

  return context;
}
