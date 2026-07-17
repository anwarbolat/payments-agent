import { useContext, useState } from "react";
import { SidebarContext } from "../../context/SidebarContext";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import { CopilotDisclaimer } from "../copilot-sidebar/CopilotDisclaimer";
import { AGENT_HUB_COMPOSER_TEXTAREA_ID } from "../copilot-sidebar/constants";

const AGENT_HUB_COMPOSER_ARIA_LABEL = "Ask Sage Copilot a question or request a task";

type AgentHubComposerProps = {
  onSend?: (prompt: string) => void;
};

export function AgentHubComposer({ onSend }: AgentHubComposerProps) {
  const [taskPrompt, setTaskPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  const handleSend = () => {
    const trimmed = taskPrompt.trim();
    if (!trimmed && !attachedFile) return;
    const prompt = trimmed || `Review the attached file: ${attachedFile?.name}`;

    if (onSend) {
      onSend(prompt);
      setTaskPrompt("");
      setAttachedFile(null);
      return;
    }

    setChatScenario({
      id: "agent-hub-composer",
      title: "Agent Hub",
      intro: "",
      starterQuestion: prompt,
      autoSend: true,
    });
    setSidebarMode("chat");
    setOpen(true);
    setTaskPrompt("");
    setAttachedFile(null);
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
        defaultMultilineLayout
        placeholder="Ask Copilot to create an invoice, chase a payment, or review your books"
        showFileUpload
        onFileSelect={setAttachedFile}
        composerPills={
          attachedFile
            ? [{ id: "agent-hub-attachment", label: attachedFile.name }]
            : []
        }
        onRemoveComposerPill={() => setAttachedFile(null)}
      />

      <CopilotDisclaimer tone="muted" />
    </div>
  );
}
