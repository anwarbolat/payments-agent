import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { IconChevronRight, IconDotsVertical } from "@tabler/icons-react";
import ButtonNext, { type ButtonProps } from "carbon-react/lib/components/button/__next__";
import { ActionPopover, ActionPopoverItem } from "carbon-react/lib/components/action-popover";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { useHelpInCopilotVariant } from "../../hooks/useHelpInCopilotVariant";
import { CopilotBackToButton } from "../copilot-sidebar/CopilotBackToButton";
import ShellIcon from "./ShellIcon";
import {
  LIVE_SUPPORT_CALLBACK_CANCEL,
  LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST,
  LIVE_SUPPORT_CALLBACK_CONFIRMED,
  LIVE_SUPPORT_CALLBACK_DETAILS_PROMPT,
  LIVE_SUPPORT_CALLBACK_DECLINED,
  LIVE_SUPPORT_CALLBACK_NAME_PROMPT,
  LIVE_SUPPORT_CALLBACK_NO,
  LIVE_SUPPORT_CALLBACK_OFFER,
  LIVE_SUPPORT_CALLBACK_YES,
  LIVE_SUPPORT_CALL_HELP_RESPONSE,
  LIVE_SUPPORT_CHAT_EXPERT_REQUEST,
  isCallHelpRequest,
} from "../../data/copilotLiveSupport";

export type SupportChatMessage = { id: number; text: string };
type CallbackStep = "offer" | "name" | "details" | "complete" | "declined";
type ActionTriggerButtonProps = ButtonProps & {
  tabIndex: number;
  "data-element": string;
  "aria-haspopup": string;
  "aria-controls": string;
  "aria-expanded": string;
};

function SupportAssistantMessage({
  usesCopilotChatbot,
  children,
}: {
  usesCopilotChatbot: boolean;
  children: ReactNode;
}) {
  return (
    <div className="product-shell-help-chat__assistant-message">
      {usesCopilotChatbot ? (
        <img
          className="product-shell-help-chat__agent-avatar product-shell-help-chat__agent-avatar--copilot"
          src="/copilot-logo.svg"
          alt=""
        />
      ) : (
        <img
          className="product-shell-help-chat__agent-avatar product-shell-help-chat__agent-avatar--support"
          src="/avatars/live-support-agent.svg"
          alt="Sarah"
        />
      )}
      <div className="product-shell-help-chat__assistant-messages">{children}</div>
    </div>
  );
}

/** PROTOTYPE: The support conversation is local until live chat is connected. */
export default function HelpSupportChat({
  onBackToArticle,
  shouldConnectToAgent,
  callbackMode,
  callHelpMode,
  messages,
  onSendMessage,
  onResetMessages,
  onEndChat,
}: {
  onBackToArticle: () => void;
  shouldConnectToAgent: boolean;
  callbackMode: boolean;
  callHelpMode: boolean;
  messages: SupportChatMessage[];
  onSendMessage: (message: SupportChatMessage) => void;
  onResetMessages: () => void;
  onEndChat: () => void;
}) {
  const helpInCopilotVariant = useHelpInCopilotVariant();
  const [question, setQuestion] = useState("");
  const [callbackStep, setCallbackStep] = useState<CallbackStep>("offer");
  const [callbackName, setCallbackName] = useState("");
  const [isCallbackFlow, setIsCallbackFlow] = useState(callbackMode);
  const [isCallHelpFlow, setIsCallHelpFlow] = useState(callHelpMode);
  const usesCopilotChatbot =
    helpInCopilotVariant === "v2" || isCallHelpFlow || isCallbackFlow;
  const shouldConnectToLiveAgent = shouldConnectToAgent && !usesCopilotChatbot;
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

  useEffect(() => {
    setIsCallbackFlow(callbackMode);
    setIsCallHelpFlow(callHelpMode);
    setCallbackStep("offer");
    setCallbackName("");
    setQuestion("");
  }, [callbackMode, callHelpMode]);

  const sendQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = question.trim();
    if (!message) return;
    if (isCallbackFlow && callbackStep === "name") {
      setCallbackName(message);
      setCallbackStep("details");
      setQuestion("");
      return;
    }
    if (isCallHelpRequest(message)) {
      onSendMessage({ id: Date.now(), text: message });
      setIsCallHelpFlow(true);
      setQuestion("");
      return;
    }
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

  const canEnterCallbackName = isCallbackFlow && callbackStep === "name";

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
            <ActionPopoverItem onClick={onEndChat}>End chat</ActionPopoverItem>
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
        ) : isCallbackFlow ? (
          <>
            <SupportAssistantMessage usesCopilotChatbot={usesCopilotChatbot}>
              <div className="product-shell-help-chat__bubble">
                <Typography variant="small" as="p" mb={0}>{LIVE_SUPPORT_CALLBACK_OFFER}</Typography>
              </div>
            </SupportAssistantMessage>
            {callbackStep === "offer" ? (
              <div className="product-shell-help-chat__callback-actions" role="group" aria-label="Callback request options">
                <ButtonNext variantType="secondary" fullWidth onClick={() => setCallbackStep("name")}>
                  {LIVE_SUPPORT_CALLBACK_YES}
                </ButtonNext>
                <ButtonNext variantType="secondary" fullWidth onClick={() => setCallbackStep("declined")}>
                  {LIVE_SUPPORT_CALLBACK_NO}
                </ButtonNext>
              </div>
            ) : null}
            {callbackStep === "name" || callbackStep === "details" || callbackStep === "complete" ? (
              <SupportAssistantMessage usesCopilotChatbot={usesCopilotChatbot}>
                <div className="product-shell-help-chat__bubble">
                  <Typography variant="small" as="p" mb={0}>{LIVE_SUPPORT_CALLBACK_NAME_PROMPT}</Typography>
                </div>
              </SupportAssistantMessage>
            ) : null}
            {callbackName ? (
              <Typography className="product-shell-help-chat__user-message" variant="small" as="p" mb={0}>
                {callbackName}
              </Typography>
            ) : null}
            {callbackStep === "details" || callbackStep === "complete" ? (
              <>
                <SupportAssistantMessage usesCopilotChatbot={usesCopilotChatbot}>
                  <div className="product-shell-help-chat__bubble">
                    <Typography variant="small" as="p" mb={0}>{LIVE_SUPPORT_CALLBACK_DETAILS_PROMPT}</Typography>
                  </div>
                </SupportAssistantMessage>
                {callbackStep === "details" ? (
                  <div className="product-shell-help-chat__callback-actions" role="group" aria-label="Callback details confirmation">
                    <ButtonNext variantType="secondary" fullWidth onClick={() => setCallbackStep("complete")}>
                      {LIVE_SUPPORT_CALLBACK_YES}
                    </ButtonNext>
                    <ButtonNext variantType="secondary" fullWidth onClick={() => setCallbackStep("declined")}>
                      {LIVE_SUPPORT_CALLBACK_NO}
                    </ButtonNext>
                    <ButtonNext variantType="secondary" fullWidth onClick={() => setCallbackStep("declined")}>
                      {LIVE_SUPPORT_CALLBACK_CANCEL}
                    </ButtonNext>
                  </div>
                ) : null}
              </>
            ) : null}
            {callbackStep === "complete" || callbackStep === "declined" ? (
              <SupportAssistantMessage usesCopilotChatbot={usesCopilotChatbot}>
                <div className="product-shell-help-chat__bubble">
                  <Typography variant="small" as="p" mb={0}>
                    {callbackStep === "complete" ? LIVE_SUPPORT_CALLBACK_CONFIRMED : LIVE_SUPPORT_CALLBACK_DECLINED}
                  </Typography>
                </div>
              </SupportAssistantMessage>
            ) : null}
          </>
        ) : isCallHelpFlow ? (
          <>
            <SupportAssistantMessage usesCopilotChatbot={usesCopilotChatbot}>
              <div className="product-shell-help-chat__bubble">
                <Typography variant="small" as="p" mb={0}>{LIVE_SUPPORT_CALL_HELP_RESPONSE}</Typography>
              </div>
            </SupportAssistantMessage>
            <div className="product-shell-help-chat__callback-actions" role="group" aria-label="Expert support options">
              <ButtonNext variantType="secondary" fullWidth onClick={() => {
                setIsCallHelpFlow(false);
                setIsConnectingToAgent(true);
                window.setTimeout(() => setIsConnectingToAgent(false), 1600);
              }}>
                {LIVE_SUPPORT_CHAT_EXPERT_REQUEST}
              </ButtonNext>
              <ButtonNext variantType="secondary" fullWidth onClick={() => {
                setIsCallHelpFlow(false);
                setIsCallbackFlow(true);
                setCallbackStep("offer");
              }}>
                {LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST}
              </ButtonNext>
            </div>
          </>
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
        {!isCallbackFlow && messages.map((message) => (
          <Typography className="product-shell-help-chat__user-message" variant="small" as="p" mb={0} key={message.id}>
            {message.text}
          </Typography>
        ))}
      </div>

      {!isCallbackFlow || canEnterCallbackName ? <form className="product-shell-help-chat__composer" onSubmit={sendQuestion}>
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
      </form> : null}
    </section>
  );
}
