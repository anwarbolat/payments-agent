import { useContext, useEffect, useRef, useState } from "react";
import { SidebarContext } from "../../context/SidebarContext";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import { AGENT_HUB_COMPOSER_TEXTAREA_ID } from "../copilot-sidebar/constants";

const AGENT_HUB_COMPOSER_ARIA_LABEL = "Ask Sage Copilot a question or request a task";

type AgentHubComposerProps = {
  onSend?: (prompt: string) => void;
  /** v3 feed — two-line ask box; actions inline (no bottom footer row) */
  variant?: "default" | "feed-v3";
};

export function AgentHubComposer({ onSend, variant = "default" }: AgentHubComposerProps) {
  const [taskPrompt, setTaskPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isStuck, setIsStuck] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  // PROTOTYPE: detect sticky state so we only paint the AI wash while stuck —
  // when free-scrolling, stay transparent so the page wash shows through seamlessly.
  useEffect(() => {
    if (variant === "feed-v3") return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const root = sentinel.closest(".ask-sage__hub");
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
      },
      { root: root instanceof Element ? root : null, threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [variant]);

  const isFeedV3Composer = variant === "feed-v3";

  const handleSend = () => {
    const trimmed = taskPrompt.trim();
    if (!trimmed && !attachedFile) {
      if (isFeedV3Composer) {
        document.getElementById(AGENT_HUB_COMPOSER_TEXTAREA_ID)?.focus();
      }
      return;
    }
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
    <>
      <div
        ref={sentinelRef}
        className="agent-hub-composer-sentinel"
        aria-hidden="true"
      />
      <div
        className={`agent-hub-composer${
          isStuck && !isFeedV3Composer ? " agent-hub-composer--stuck" : ""
        }${isFeedV3Composer ? " agent-hub-composer--scroll-with-page" : ""}`}
      >
        <CopilotChatComposer
          question={taskPrompt}
          setQuestion={setTaskPrompt}
          onSend={handleSend}
          isWaitingForResponse={false}
          textareaId={AGENT_HUB_COMPOSER_TEXTAREA_ID}
          ariaLabel={AGENT_HUB_COMPOSER_ARIA_LABEL}
          placeholder="Ask Copilot to create an invoice, chase a payment, or review your books"
          showFileUpload
          onFileSelect={setAttachedFile}
          composerPills={
            attachedFile
              ? [{ id: "agent-hub-attachment", label: attachedFile.name }]
              : []
          }
          onRemoveComposerPill={() => setAttachedFile(null)}
          {...(isFeedV3Composer
            ? {
                defaultMultilineLayout: true,
                multilineActionsPlacement: "inline" as const,
                sendAlwaysEnabled: true,
              }
            : {})}
        />
        {/* PROTOTYPE: AgentHubConnectors hidden for now — re-add under the composer when ready */}
      </div>
    </>
  );
}
