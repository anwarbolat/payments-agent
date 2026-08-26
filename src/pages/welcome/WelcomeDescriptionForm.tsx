import { useEffect, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { CopilotChatComposer } from "../../components/copilot-sidebar/CopilotChatComposer";
import { PRODUCT_SHELL_ORG } from "../../data/productShellNav";
import {
  BUSINESS_DESCRIPTION_EXAMPLES,
  buildWelcomeOnboardingMessage,
  type WelcomeIntentPrompt,
} from "../../data/welcomeOnboardingData";
import WelcomeIntentPrompts from "./WelcomeIntentPrompts";

type WelcomeDescriptionFormProps = {
  onComplete: (message: string) => void;
};

export default function WelcomeDescriptionForm({ onComplete }: WelcomeDescriptionFormProps) {
  const [description, setDescription] = useState("");
  const [selectedIntentIds, setSelectedIntentIds] = useState<string[]>([]);
  const [examplePromptIndex, setExamplePromptIndex] = useState(0);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  useEffect(() => {
    if (description) return;
    const exampleTimer = window.setInterval(() => {
      setExamplePromptIndex(
        (current) => (current + 1) % BUSINESS_DESCRIPTION_EXAMPLES.length,
      );
    }, 3_200);
    return () => window.clearInterval(exampleTimer);
  }, [description]);

  const updateDescription = (nextDescription: string) => {
    setDescription(nextDescription);
  };

  const toggleIntent = (intent: WelcomeIntentPrompt) => {
    setSelectedIntentIds((current) =>
      current.includes(intent.id)
        ? current.filter((id) => id !== intent.id)
        : [...current, intent.id],
    );
  };

  const submitDescription = () => {
    if (selectedIntentIds.length === 0) return;
    onComplete(buildWelcomeOnboardingMessage(description, selectedIntentIds));
  };

  const composerPills = attachedFile
    ? [
        {
          id: "welcome-business-context",
          label: attachedFile.name,
          subtitle: attachedFile.name.includes(".")
            ? attachedFile.name.split(".").pop()?.toUpperCase()
            : "File",
        },
      ]
    : [];

  return (
    <form
      className="welcome-onboarding-form"
      onSubmit={(event) => {
        event.preventDefault();
        submitDescription();
      }}
    >
      <WelcomeIntentPrompts
        selectedIntentIds={selectedIntentIds}
        onToggleIntent={toggleIntent}
      />

      <section className="welcome-details" aria-labelledby="welcome-details-label">
        <div className="welcome-details__legend">
          <Typography
            id="welcome-details-label"
            className="welcome-form-section__title"
            variant="h3"
            as="h2"
            mb={0}
          >
            Tell us more about {PRODUCT_SHELL_ORG.name}
          </Typography>
          <Typography
            className="welcome-form-section__description"
            variant="small"
            as="p"
            mb={0}
          >
            For example, tell us about your team, how customers pay, or how you handle VAT.
          </Typography>
        </div>
        <div className="welcome-composer-shell">
          <CopilotChatComposer
            question={description}
            setQuestion={updateDescription}
            onSend={submitDescription}
            isWaitingForResponse={false}
            variant="feed-v3"
            textareaId="welcome-business-description"
            ariaLabelledBy="welcome-details-label"
            defaultMultilineLayout
            multilineActionsPlacement="inline"
            placeholder={`For example: “${BUSINESS_DESCRIPTION_EXAMPLES[examplePromptIndex]}”`}
            showFileUpload
            onFileSelect={setAttachedFile}
            composerPills={composerPills}
            onRemoveComposerPill={() => setAttachedFile(null)}
            composerPillsLabel="Business context"
            composerPillsPlacement="cards"
            showSendAction={false}
            submitOnEnter={false}
          />
        </div>
      </section>

      <div className="welcome-onboarding-form__actions">
        <ButtonNext
          variantType="primary"
          size="medium"
          type="submit"
          disabled={selectedIntentIds.length === 0}
        >
          Continue
        </ButtonNext>
      </div>
    </form>
  );
}
