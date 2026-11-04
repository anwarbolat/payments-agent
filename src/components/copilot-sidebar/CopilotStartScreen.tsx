import Typography from "carbon-react/lib/components/typography";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";

export function CopilotStartWelcome() {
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
    </div>
  );
}
