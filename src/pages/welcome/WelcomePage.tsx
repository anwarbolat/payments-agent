import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconUser } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import WelcomeActivityDialog from "./WelcomeActivityDialog";
import WelcomeDescriptionForm from "./WelcomeDescriptionForm";
import WelcomeOptionsMenu from "./WelcomeOptionsMenu";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { WELCOME_ONBOARDING_RESPONSE_PRESET } from "../../components/copilot-sidebar/welcomeOnboardingChat";
import "./welcome-page.css";

export default function WelcomePage() {
  const navigate = useNavigate();
  const { openChatScenario } = useAskSageCopilot();
  const [activityOpen, setActivityOpen] = useState(false);
  const [backgroundAnimationEnabled, setBackgroundAnimationEnabled] = useState(true);
  const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";

  const continueToCopilot = (initialMessage: string) => {
    openChatScenario({
      id: "welcome-onboarding",
      title: `${firstName}, let's make Sage work for you`,
      intro: "",
      starterQuestion: initialMessage,
      autoSend: true,
      responsePreset: WELCOME_ONBOARDING_RESPONSE_PRESET,
    });
    navigate("/", { replace: true });
  };

  return (
    <div className="welcome-page welcome-page--ready">
      <div className="welcome-page__layout">
        <div className="welcome-page__primary">
          <header className="welcome-page__greeting">
            <div className="welcome-page__greeting-title">
              <h1>{firstName}, let&apos;s make Sage work for you</h1>
              <p>
                Tell us a little about your business and what you want to get done. We&apos;ll
                set things up to match.
              </p>
            </div>
            <div className="welcome-page__greeting-actions">
              <ButtonNext
                className="welcome-page__activity-trigger"
                variant="default"
                variantType="subtle"
                size="small"
                type="button"
                aria-haspopup="dialog"
                onClick={() => setActivityOpen(true)}
              >
                <span className="welcome-page__activity-label">
                  <span className="welcome-page__activity-pulse" aria-hidden />
                  See Agent activity
                </span>
              </ButtonNext>
              <div className="welcome-page__context" aria-label="Page controls">
                <div className="welcome-page__avatar-stack" aria-label="User and Sage Copilot">
                  <span className="welcome-page__context-icon" aria-hidden>
                    <ShellIcon icon={IconUser} size={18} />
                  </span>
                  <img className="welcome-page__copilot-avatar" src="/copilot-logo.svg" alt="Sage Copilot" />
                </div>
                <WelcomeOptionsMenu
                  backgroundAnimationEnabled={backgroundAnimationEnabled}
                  onBackgroundAnimationChange={setBackgroundAnimationEnabled}
                />
              </div>
            </div>
          </header>

          <main
            className={`welcome-page__canvas${
              backgroundAnimationEnabled ? "" : " welcome-page__canvas--plain"
            }`}
          >
            <div className="welcome-page__content">
              <WelcomeDescriptionForm onComplete={continueToCopilot} />
            </div>
          </main>
        </div>
      </div>

      <WelcomeActivityDialog open={activityOpen} onClose={() => setActivityOpen(false)} />
    </div>
  );
}
