import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ConstellationGrid from "../../components/ui/constellation-grid";
import { PRODUCT_SHELL_ROUTES, PRODUCT_SHELL_USER } from "../../data/productShellNav";
import WelcomeDescriptionForm from "./WelcomeDescriptionForm";
import WelcomeCopilotWorkspace from "./WelcomeCopilotWorkspace";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { WELCOME_ONBOARDING_RESPONSE_PRESET } from "../../components/copilot-sidebar/welcomeOnboardingChat";
import "./welcome-page.css";

type WelcomeFormDraft = {
  selectedIntentIds: string[];
  description: string;
};

export default function WelcomePage() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLElement>(null);
  const { chat, view, openChatScenario, returnToHub } = useAskSageCopilot();
  const [welcomeDraft, setWelcomeDraft] = useState<WelcomeFormDraft>({
    selectedIntentIds: [],
    description: "",
  });
  const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
  const isWelcomeCopilotActive =
    view === "chat" &&
    chat.chatScenario?.responsePreset === WELCOME_ONBOARDING_RESPONSE_PRESET;

  const continueToCopilot = (initialMessage: string, draft: WelcomeFormDraft) => {
    setWelcomeDraft(draft);
    openChatScenario({
      id: "welcome-onboarding",
      title: `Setting up Sage for ${firstName}`,
      intro: "",
      starterQuestion: initialMessage,
      autoSend: true,
      responsePreset: WELCOME_ONBOARDING_RESPONSE_PRESET,
    });
  };

  const skipToApp = () => {
    returnToHub();
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };

  useEffect(() => {
    if (isWelcomeCopilotActive) return;

    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let animationFrame: number | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let pointerWeight = 0;
    let pointerActiveUntil = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let previousTime = performance.now();

    const renderOrbPosition = (time: number) => {
      const frameScale = Math.min((time - previousTime) / (1000 / 60), 2);
      previousTime = time;

      const idleX = Math.sin(time * 0.00011) * 0.46 + Math.sin(time * 0.000037 + 1.4) * 0.14;
      const idleY = Math.cos(time * 0.00009 + 0.7) * 0.4 + Math.sin(time * 0.000043) * 0.12;
      const desiredPointerWeight = time < pointerActiveUntil ? 1 : 0;
      pointerWeight += (desiredPointerWeight - pointerWeight) * 0.035 * frameScale;
      targetX = idleX * (1 - pointerWeight) + pointerX * pointerWeight;
      targetY = idleY * (1 - pointerWeight) + pointerY * pointerWeight;

      velocityX += (targetX - currentX) * 0.022 * frameScale;
      velocityY += (targetY - currentY) * 0.022 * frameScale;
      velocityX *= Math.pow(0.9, frameScale);
      velocityY *= Math.pow(0.9, frameScale);
      currentX += velocityX * frameScale;
      currentY += velocityY * frameScale;

      canvas.style.setProperty("--welcome-orb-x", `${currentX * 86}px`);
      canvas.style.setProperty("--welcome-orb-y", `${currentY * 62}px`);
      canvas.style.setProperty("--welcome-orb-x-far", `${currentX * 122}px`);
      canvas.style.setProperty("--welcome-orb-y-far", `${currentY * 88}px`);
      canvas.style.setProperty("--welcome-orb-x-reverse", `${currentX * -56}px`);
      canvas.style.setProperty("--welcome-orb-y-reverse", `${currentY * -40}px`);

      animationFrame = window.requestAnimationFrame(renderOrbPosition);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const bounds = canvas.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      pointerActiveUntil = performance.now() + 1400;
    };

    const resetOrbPosition = () => {
      pointerActiveUntil = 0;
    };

    canvas.addEventListener("pointermove", handlePointerMove, { passive: true });
    canvas.addEventListener("pointerleave", resetOrbPosition);
    animationFrame = window.requestAnimationFrame(renderOrbPosition);

    return () => {
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", resetOrbPosition);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    };
  }, [isWelcomeCopilotActive]);

  return (
    <div
      className={`welcome-page welcome-page--ready${
        isWelcomeCopilotActive ? " welcome-page--copilot-active" : ""
      }`}
    >
      <div className="welcome-page__layout">
        <div className="welcome-page__primary">
          <header className="welcome-page__greeting">
            <div className="welcome-page__greeting-title">
              <h1>{firstName}, let&apos;s get your business set up</h1>
              <p>
                Pick what matters most to you below. Sage Copilot will personalise your
                setup.
              </p>
            </div>
            <div className="welcome-page__greeting-actions">
              <ButtonNext
                className="welcome-page__skip-trigger"
                variant="default"
                variantType="subtle"
                size="small"
                type="button"
                onClick={skipToApp}
              >
                Skip this
              </ButtonNext>
            </div>
          </header>

          <main
            ref={canvasRef}
            className={`welcome-page__canvas${
              isWelcomeCopilotActive
                ? " welcome-page__canvas--copilot"
                : " welcome-page__canvas--form"
            }`}
          >
            {!isWelcomeCopilotActive ? (
              <>
                <span className="welcome-page__orb welcome-page__orb--green" aria-hidden />
                <span className="welcome-page__orb welcome-page__orb--violet" aria-hidden />
                <span className="welcome-page__orb welcome-page__orb--teal" aria-hidden />
                <ConstellationGrid />
              </>
            ) : null}
            <div className="welcome-page__canvas-content">
              {isWelcomeCopilotActive ? (
                <WelcomeCopilotWorkspace onReturnToWelcomeForm={returnToHub} />
              ) : (
                <div className="welcome-page__content">
                  <WelcomeDescriptionForm
                    initialSelectedIntentIds={welcomeDraft.selectedIntentIds}
                    initialDescription={welcomeDraft.description}
                    onComplete={continueToCopilot}
                  />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
