import { useNavigate } from "react-router-dom";
import WelcomeDescriptionForm from "./WelcomeDescriptionForm";
import WelcomeWizardLayout, { getWelcomeFirstName } from "./WelcomeWizardLayout";
import { useWelcomeWizard } from "./WelcomeWizardContext";
import { WELCOME_ROUTES } from "./welcomeRoutes";

export default function WelcomeSetupPage() {
  const navigate = useNavigate();
  const { draft, saveDraft, beginPersonalisation } = useWelcomeWizard();
  const firstName = getWelcomeFirstName();

  const handleComplete = (nextDraft: {
    selectedIntentIds: string[];
    description: string;
  }) => {
    saveDraft(nextDraft);
    beginPersonalisation();
  };

  return (
    <WelcomeWizardLayout
      title={`${firstName}, let's personalise Sage for you`}
      subtitle="Choose what matters most and share a little context. We'll tailor Copilot and your next steps around you."
    >
      <WelcomeDescriptionForm
        initialSelectedIntentIds={draft.selectedIntentIds}
        initialDescription={draft.description}
        onBack={() => navigate(WELCOME_ROUTES.company)}
        onComplete={handleComplete}
      />
    </WelcomeWizardLayout>
  );
}
