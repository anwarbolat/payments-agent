import { useEffect, useState, type FormEvent } from "react";
import { IconChevronRight, IconDotsVertical } from "@tabler/icons-react";
import ButtonNext, { type ButtonProps } from "carbon-react/lib/components/button/__next__";
import { ActionPopover, ActionPopoverItem } from "carbon-react/lib/components/action-popover";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { useHelpInCopilotVariant } from "../../hooks/useHelpInCopilotVariant";
import { CopilotBackToButton } from "../copilot-sidebar/CopilotBackToButton";
import ShellIcon from "./ShellIcon";

export type SupportChatMessage = { id: number; text: string };
type ActionTriggerButtonProps = ButtonProps & {
  tabIndex: number;
  "data-element": string;
  "aria-haspopup": string;
  "aria-controls": string;
  "aria-expanded": string;
};

/** PROTOTYPE: The support conversation is local until live chat is connected. */
export default function HelpSupportChat({
  onBackToArticle,
  shouldConnectToAgent,
  messages,
  onSendMessage,
  onResetMessages,
}: {
  onBackToArticle: () => void;
  shouldConnectToAgent: boolean;
  messages: SupportChatMessage[];
  onSendMessage: (message: SupportChatMessage) => void;
  onResetMessages: () => void;
}) {
  const helpInCopilotVariant = useHelpInCopilotVariant();
  const usesCopilotChatbot = helpInCopilotVariant === "v2";
  const shouldConnectToLiveAgent = shouldConnectToAgent && !usesCopilotChatbot;
  const [question, setQuestion] = useState("");
  const [isConnectingToAgent, setIsConnectingToAgent] = useState(shouldConnectToLiveAgent);

  useEffect(() => {
    if (!shouldConnectToLiveAgent) {
      setIsConnectingToAgent(false);
      return;
    }
    setIsConnectingToAgent(true);
    // PROTOTYPE: emulate the handover until a live-support connection is available.
    const handoffTimer = window.setTimeout(() => setIsConnectingToAgent(false), 1600);
    return () => window.clearTimeout(handoffTimer);
  }, [shouldConnectToLiveAgent]);

  const sendQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = question.trim();
    if (!message) return;
    onSendMessage({ id: Date.now(), text: message });
    setQuestion("");
  };

  const downloadTranscript = () => {
    // PROTOTYPE: create a local text file until support chat exports are connected.
    const transcript = [
      "Help and Support chat transcript",
      usesCopilotChatbot ? "Copilot: Hi Molly!" : "Sage Assistant: Hi Molly, I'm Sarah, how can I help you?",
      ...(usesCopilotChatbot ? ["Copilot: How can I help you with Sage Accounting?"] : []),
      ...messages.map((message) => `Molly: ${message.text}`),
    ].join("\n");
    const downloadUrl = URL.createObjectURL(new Blob([transcript], { type: "text/plain" }));
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = "help-and-support-chat.txt";
    downloadLink.click();
    URL.revokeObjectURL(downloadUrl);
  };

  return (
    <section className="product-shell-help-chat" aria-label="Help and Support chat">
      <div className="product-shell-help-chat__toolbar">
        <CopilotBackToButton label="Back" onClick={onBackToArticle} />
        <div className="product-shell-help-chat__actions">
          <ActionPopover
            aria-label="Help chat actions"
            rightAlignMenu
            renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
              const triggerProps = { tabIndex, "data-element": dataElement, ...ariaAttributes } as ActionTriggerButtonProps;
              return <ButtonNext {...triggerProps} variantType="subtle" size="small">Actions <ShellIcon icon={IconDotsVertical} size={18} /></ButtonNext>;
            }}
          >
            <ActionPopoverItem onClick={downloadTranscript}>Download transcript</ActionPopoverItem>
            <ActionPopoverItem onClick={() => { onResetMessages(); setQuestion(""); }}>Start a new chat</ActionPopoverItem>
          </ActionPopover>
        </div>
      </div>

      <div className="product-shell-help-chat__messages" aria-live="polite">
        {isConnectingToAgent ? (
          <div className="product-shell-help-chat__connecting" role="status">
            <LoaderSpinner size="small" showSpinnerLabel={false} />
            <Typography variant="p" as="p" mb={0}>Connecting you to an agent...</Typography>
          </div>
        ) : (
          <>
            <div className="product-shell-help-chat__assistant-message">
              {usesCopilotChatbot ? <img className="product-shell-help-chat__agent-avatar product-shell-help-chat__agent-avatar--copilot" src="/copilot-logo.svg" alt="" /> : <img className="product-shell-help-chat__agent-avatar product-shell-help-chat__agent-avatar--support" src="/avatars/live-support-agent.svg" alt="Sarah" />}
              <div className="product-shell-help-chat__assistant-messages">
                {usesCopilotChatbot ? <>
                  <div className="product-shell-help-chat__bubble">
                    <Typography variant="small" as="p" mb={0}>Hi Molly!</Typography>
                  </div>
                  <div className="product-shell-help-chat__bubble">
                    <Typography variant="small" as="p" mb={0}>How can I help you with <strong>Sage Accounting?</strong></Typography>
                  </div>
                </> : <div className="product-shell-help-chat__bubble">
                  <Typography variant="small" as="p" mb={0}>Hi Molly, I'm Sarah, how can I help you?</Typography>
                </div>}
              </div>
            </div>
          </>
        )}
        {messages.map((message) => (
          <Typography className="product-shell-help-chat__user-message" variant="small" as="p" mb={0} key={message.id}>
            {message.text}
          </Typography>
        ))}
      </div>

      <form className="product-shell-help-chat__composer" onSubmit={sendQuestion}>
        <div className="product-shell-help-chat__composer-field">
          <Textbox
            id="help-support-chat-question"
            label=""
            aria-label="Ask your question here"
            placeholder="ask your question here"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            maxWidth="100%"
            mb={0}
          />
          <ButtonNext className="product-shell-help-chat__send" type="submit" variantType="secondary" size="small" aria-label="Send question" disabled={!question.trim()}>
            <ShellIcon icon={IconChevronRight} size={22} />
          </ButtonNext>
        </div>
      </form>
    </section>
  );
}
