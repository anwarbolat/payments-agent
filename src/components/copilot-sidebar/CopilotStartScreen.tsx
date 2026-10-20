import { IconHelpCircle, IconSparkles } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  COPILOT_START_AI_PROMPTS,
  COPILOT_START_SUPPORT_PROMPTS,
} from "../../data/copilotStartPrompts";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";

type CopilotStartPromptProps = {
  onSend: (prompt: string) => void;
};

export function CopilotStartWelcome({ onSend }: CopilotStartPromptProps) {
  return (
    <div className="sage-copilot-chat-empty" role="status">
      <img
        className="sage-copilot-chat-empty__logo"
        src="/copilot-logo.svg"
        alt=""
        width={48}
        height={48}
      />
      <div className="sage-copilot-chat-empty__copy">
        <Typography
          className="sage-copilot-chat-empty__greeting"
          variant="h2"
          as="p"
          mb={0}
        >
          Hi {PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there"}
        </Typography>
        <Typography
          className="sage-copilot-chat-empty__prompt"
          variant="h2"
          as="p"
          mb={0}
        >
          What can I help with?
        </Typography>
      </div>
      <div className="sage-copilot-chat-empty__ai-actions" role="group" aria-label="Suggested AI actions">
        {COPILOT_START_AI_PROMPTS.map((prompt) => (
          <ButtonNext
            key={prompt}
            variant="gradient"
            variantType="secondary"
              noWrap={false}
              className="sage-copilot-start-prompt"
            onClick={() => onSend(prompt)}
          >
            <ShellIcon icon={IconSparkles} size={18} />
            {prompt}
          </ButtonNext>
        ))}
      </div>
      <div className="sage-copilot-chat-empty__help-section">
        <Typography
          className="sage-copilot-chat-empty__help-title"
          variant="small"
          as="p"
          margin={0}
        >
          Help and support relating to <strong>Transactions</strong>
        </Typography>
        <div className="sage-copilot-chat-empty__help-actions" role="group" aria-label="Popular support searches">
          {COPILOT_START_SUPPORT_PROMPTS.map((prompt) => (
            <ButtonNext
              key={prompt}
              variantType="secondary"
              noWrap={false}
              className="sage-copilot-start-prompt"
              onClick={() => onSend(prompt)}
            >
              <ShellIcon icon={IconHelpCircle} size={18} />
              {prompt}
            </ButtonNext>
          ))}
        </div>
      </div>
    </div>
  );
}
