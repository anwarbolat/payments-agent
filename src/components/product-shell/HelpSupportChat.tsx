import { useState, type FormEvent } from "react";
import { IconChevronRight, IconDotsVertical } from "@tabler/icons-react";
import ButtonNext, { type ButtonProps } from "carbon-react/lib/components/button/__next__";
import { ActionPopover, ActionPopoverItem } from "carbon-react/lib/components/action-popover";
import MultiActionButton, { MultiActionButtonDivider } from "carbon-react/lib/components/multi-action-button";
import { MenuItem } from "carbon-react/lib/components/menu";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import copilotLogo from "../../assets/copilot-logo.svg";
import ShellIcon from "./ShellIcon";

type ChatMessage = { id: number; text: string };
type ActionTriggerButtonProps = ButtonProps & {
  tabIndex: number;
  "data-element": string;
  "aria-haspopup": string;
  "aria-controls": string;
  "aria-expanded": string;
};

/** PROTOTYPE: The support conversation is local until live chat is connected. */
export default function HelpSupportChat({
  onBackToSearchResults,
  onBackToArticle,
  onBackToHelpHome,
}: {
  onBackToSearchResults: () => void;
  onBackToArticle: () => void;
  onBackToHelpHome: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const sendQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = question.trim();
    if (!message) return;
    setMessages((currentMessages) => [...currentMessages, { id: Date.now(), text: message }]);
    setQuestion("");
  };

  const downloadTranscript = () => {
    // PROTOTYPE: create a local text file until support chat exports are connected.
    const transcript = [
      "Help and Support chat transcript",
      "Copilot: Hi Molly!",
      "Copilot: How can I help you with Sage Accounting?",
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
        <MultiActionButton text="Back to" buttonType="secondary" size="small" menuWidth="calc(var(--product-shell-copilot-dock-width, 24rem) - var(--spacing400))">
          <MenuItem onClick={onBackToArticle}>Article: Manage account overview</MenuItem>
          <MenuItem onClick={onBackToSearchResults}>Search results: How do I update my account details</MenuItem>
          <MultiActionButtonDivider />
          <MenuItem onClick={onBackToHelpHome}>Help Home</MenuItem>
        </MultiActionButton>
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
            <ActionPopoverItem onClick={() => { setMessages([]); setQuestion(""); }}>Start a new chat</ActionPopoverItem>
          </ActionPopover>
        </div>
      </div>

      <div className="product-shell-help-chat__messages" aria-live="polite">
        <div className="product-shell-help-chat__assistant-message">
          <img className="product-shell-help-chat__avatar" src={copilotLogo} alt="" />
          <div className="product-shell-help-chat__bubble">
            <Typography variant="small" as="p" mb={0}>Hi Molly!</Typography>
          </div>
        </div>
        <div className="product-shell-help-chat__assistant-message product-shell-help-chat__assistant-message--prompt">
          <div className="product-shell-help-chat__bubble">
            <Typography variant="small" as="p" mb={0}>How can I help you with <strong>Sage Accounting?</strong></Typography>
          </div>
        </div>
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
