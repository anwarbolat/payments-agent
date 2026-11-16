import { IconHelpCircle, IconSparkles } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  COPILOT_START_AI_PROMPTS,
  COPILOT_START_SUPPORT_PROMPTS,
} from "../../data/copilotStartPrompts";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";

export function CopilotStartWelcome({ onSend }: { onSend: (prompt: string) => void }) {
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
      <div className="sage-copilot-chat-empty__ai-actions" role="group" aria-label="Copilot suggestions">
        {COPILOT_START_AI_PROMPTS.map((prompt) => (
          <ButtonNext
            key={prompt}
            className="sage-copilot-start-prompt sage-copilot-start-prompt--ai"
            variant="gradient"
            variantType="secondary"
            onClick={() => onSend(prompt)}
          >
            <ShellIcon icon={IconSparkles} size={16} />
            {prompt}
          </ButtonNext>
        ))}
      </div>
      <div className="sage-copilot-chat-empty__help-section">
        <Typography className="sage-copilot-chat-empty__help-title" variant="small" as="p" margin={0}>
          Need help with <strong>Home</strong>?
        </Typography>
        <div className="sage-copilot-chat-empty__help-actions" role="group" aria-label="Transaction support suggestions">
          {COPILOT_START_SUPPORT_PROMPTS.map((prompt) => (
            <ButtonNext
              key={prompt}
              className="sage-copilot-start-prompt"
              variantType="secondary"
              onClick={() => onSend(prompt)}
            >
              <ShellIcon icon={IconHelpCircle} size={16} />
              {prompt}
            </ButtonNext>
          ))}
        </div>
      </div>
    </div>
  );
}
