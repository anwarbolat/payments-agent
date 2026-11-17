import { IconSparkles } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  COPILOT_START_AI_PROMPTS,
  COPILOT_HELP_START_PROMPTS,
  COPILOT_START_SUPPORT_PROMPTS,
} from "../../data/copilotStartPrompts";
import type { AskSageStartScreen } from "../../context/AskSageCopilotContext";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";

export function CopilotStartWelcome({
  onSend,
  startScreen = "copilot",
}: {
  onSend: (prompt: string) => void;
  startScreen?: AskSageStartScreen;
}) {
  const helpPrompts =
    startScreen === "help" ? COPILOT_HELP_START_PROMPTS : COPILOT_START_SUPPORT_PROMPTS;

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
      {startScreen === "copilot" ? (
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
      ) : null}
      <div className="sage-copilot-chat-empty__help-section">
        <Typography className="sage-copilot-chat-empty__help-title" variant="small" as="p" margin={0}>
          Common help questions relating to <strong>Home</strong>
        </Typography>
        <div className="sage-copilot-chat-empty__help-actions" role="group" aria-label="Transaction support suggestions">
          {helpPrompts.map((prompt) => (
            <ButtonNext
              key={prompt}
              className="sage-copilot-start-prompt"
              variantType="secondary"
              onClick={() => onSend(prompt)}
            >
              {prompt}
            </ButtonNext>
          ))}
        </div>
      </div>
    </div>
  );
}
