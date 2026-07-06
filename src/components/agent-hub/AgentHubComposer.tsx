import { useContext, useState } from "react";
import { SidebarContext } from "../../context/SidebarContext";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import { CopilotDisclaimer } from "../copilot-sidebar/CopilotDisclaimer";
import { AGENT_HUB_COMPOSER_TEXTAREA_ID } from "../copilot-sidebar/constants";

const AGENT_HUB_COMPOSER_ARIA_LABEL = "Ask Copilot to complete a task...";

export function AgentHubComposer() {
  const [taskPrompt, setTaskPrompt] = useState("");
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  const handleSend = () => {
    const trimmed = taskPrompt.trim();
    if (!trimmed) return;

    setChatScenario({
      id: "agent-hub-composer",
      title: "Agent Hub",
      intro: "",
      starterQuestion: trimmed,
      autoSend: true,
    });
    setSidebarMode("chat");
    setOpen(true);
    setTaskPrompt("");
  };

  return (
    <div className="agent-hub-composer">
      <CopilotChatComposer
        question={taskPrompt}
        setQuestion={setTaskPrompt}
        onSend={handleSend}
        isWaitingForResponse={false}
        textareaId={AGENT_HUB_COMPOSER_TEXTAREA_ID}
        ariaLabel={AGENT_HUB_COMPOSER_ARIA_LABEL}
        composerSize="large"
        placeholder=""
      />

      <CopilotDisclaimer />
    </div>
  );
}
