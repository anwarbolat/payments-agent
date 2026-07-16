import { AgentHubContent } from "../components/agent-hub/AgentHubContent";
import { SidebarContext } from "../context/SidebarContext";
import { useContext } from "react";
import { buildSeededChatForWorkflow } from "../components/copilot-sidebar/workflows";
import type { AgentHubTask } from "../data/agentHubData";
import "../components/agent-hub/agent-hub.css";

export default function DesignPlaygroundPage() {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  const handleSendPrompt = (prompt: string) => {
    setChatScenario({
      id: "agent-hub-composer",
      title: "Agent Hub",
      intro: "",
      starterQuestion: prompt,
      autoSend: true,
    });
    setSidebarMode("chat");
    setOpen(true);
  };

  const handleStartTask = (task: AgentHubTask) => {
    if (!task.workflowPrompt && !task.seededWorkflowId) return;

    const seededState = task.seededWorkflowId
      ? buildSeededChatForWorkflow(task.seededWorkflowId)
      : null;

    setChatScenario({
      id: `agent-hub-task-${task.id}`,
      title: task.title,
      intro: "",
      starterQuestion: task.workflowPrompt ?? "",
      ...(seededState ? { seededState } : { autoSend: true }),
    });
    setSidebarMode("chat");
    setOpen(true);
  };

  return (
    <AgentHubContent onSendPrompt={handleSendPrompt} onStartTask={handleStartTask} />
  );
}
