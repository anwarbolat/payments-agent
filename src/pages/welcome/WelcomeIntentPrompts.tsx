import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconCheck } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import {
  WELCOME_INTENT_PROMPTS,
  type WelcomeIntentPrompt,
} from "../../data/welcomeOnboardingData";

type WelcomeIntentPromptsProps = {
  selectedIntentIds: string[];
  onToggleIntent: (intent: WelcomeIntentPrompt) => void;
};

export default function WelcomeIntentPrompts({
  selectedIntentIds,
  onToggleIntent,
}: WelcomeIntentPromptsProps) {
  return (
    <section className="welcome-intents" aria-labelledby="welcome-intents-label">
      <div className="welcome-intents__legend">
        <Typography
          id="welcome-intents-label"
          className="welcome-form-section__title"
          variant="h3"
          as="h2"
          mb={0}
        >
          What would you like Sage to help with?
        </Typography>
        <Typography
          id="welcome-intents-hint"
          className="welcome-form-section__description"
          variant="small"
          as="p"
          mb={0}
        >
          Choose one or more.
        </Typography>
      </div>
      <div
        className="welcome-intents__chips"
        role="group"
        aria-label="Suggested onboarding intents"
        aria-describedby="welcome-intents-hint"
      >
        {WELCOME_INTENT_PROMPTS.map((intent) => {
          const isSelected = selectedIntentIds.includes(intent.id);

          return (
            <ButtonNext
              key={intent.id}
              className="welcome-intents__chip"
              variant="default"
              variantType="subtle"
              size="small"
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleIntent(intent)}
            >
              <span className="welcome-intents__chip-label">
                <ShellIcon icon={isSelected ? IconCheck : intent.icon} size={16} />
                {intent.label}
              </span>
            </ButtonNext>
          );
        })}
      </div>
    </section>
  );
}
