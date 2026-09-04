import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconCheck } from "@tabler/icons-react";
import ConstellationGrid from "../../components/ui/constellation-grid";
import OnboardingSageLogo from "../../components/onboarding/OnboardingSageLogo";
import ShellIcon from "../../components/product-shell/ShellIcon";
import useWelcomeOrbMotion from "../../hooks/useWelcomeOrbMotion";
import {
  WELCOME_PERSONALISING_EXIT_MS,
  WELCOME_PERSONALISING_FINAL_PAUSE_MS,
  WELCOME_PERSONALISING_STEP_MS,
  WELCOME_PERSONALISING_STEPS,
} from "./welcomePersonalisingSteps";
import "../../styles/onboarding-shell.css";
import "./welcome-page.css";
import "./welcome-personalising.css";

type WelcomePersonalisingScreenProps = {
  firstName: string;
  onReadyToReveal: () => void;
  onComplete: () => void;
};

export default function WelcomePersonalisingScreen({
  firstName,
  onReadyToReveal,
  onComplete,
}: WelcomePersonalisingScreenProps) {
  const screenRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  useWelcomeOrbMotion(screenRef);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let stepTimer: number | undefined;
    let finishTimer: number | undefined;
    let exitTimer: number | undefined;

    const scheduleFinish = () => {
      finishTimer = window.setTimeout(() => {
        onReadyToReveal();
        window.requestAnimationFrame(() => {
          setIsLeaving(true);
          exitTimer = window.setTimeout(onComplete, WELCOME_PERSONALISING_EXIT_MS);
        });
      }, WELCOME_PERSONALISING_FINAL_PAUSE_MS);
    };

    const advanceStep = (nextStep: number) => {
      if (nextStep >= WELCOME_PERSONALISING_STEPS.length) {
        setActiveStep(WELCOME_PERSONALISING_STEPS.length);
        scheduleFinish();
        return;
      }

      setActiveStep(nextStep);
      stepTimer = window.setTimeout(
        () => advanceStep(nextStep + 1),
        WELCOME_PERSONALISING_STEP_MS,
      );
    };

    stepTimer = window.setTimeout(() => advanceStep(1), WELCOME_PERSONALISING_STEP_MS);

    return () => {
      document.body.style.overflow = previousOverflow;
      if (stepTimer !== undefined) window.clearTimeout(stepTimer);
      if (finishTimer !== undefined) window.clearTimeout(finishTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, [onComplete, onReadyToReveal]);

  const statusLabel =
    activeStep >= WELCOME_PERSONALISING_STEPS.length
      ? "Your personalised Sage is ready"
      : WELCOME_PERSONALISING_STEPS[activeStep];

  return createPortal(
    <section
      ref={screenRef}
      className={[
        "welcome-personalising-screen",
        "onboarding-shell",
        "welcome-page--ready",
        isLeaving ? "welcome-personalising-screen--leaving" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-labelledby="welcome-personalising-title"
    >
      <span className="welcome-page__orb welcome-page__orb--green" aria-hidden />
      <span className="welcome-page__orb welcome-page__orb--violet" aria-hidden />
      <span className="welcome-page__orb welcome-page__orb--teal" aria-hidden />
      <ConstellationGrid />

      <div className="onboarding-shell__foreground">
        <OnboardingSageLogo />

        <div className="onboarding-shell__column welcome-personalising-screen__content">
          <header className="onboarding-shell__heading">
            <h1 id="welcome-personalising-title">Personalising Sage for you, {firstName}</h1>
            <p className="welcome-personalising-screen__sr-status" aria-live="polite">
              {statusLabel}
            </p>
          </header>

          <div className="onboarding-shell__panel welcome-personalising-screen__panel">
            <ol className="welcome-personalising-screen__steps">
            {WELCOME_PERSONALISING_STEPS.map((label, index) => {
              const isComplete = index < activeStep;
              const isActive = index === activeStep;

              return (
                <li
                  key={label}
                  className={[
                    "welcome-personalising-screen__step",
                    isComplete ? "welcome-personalising-screen__step--complete" : "",
                    isActive ? "welcome-personalising-screen__step--active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={isActive ? "step" : undefined}
                >
                  <span className="welcome-personalising-screen__step-marker" aria-hidden>
                    {isComplete ? (
                      <ShellIcon icon={IconCheck} size={14} strokeWidth={2.25} />
                    ) : (
                      <span
                        className={[
                          "welcome-personalising-screen__step-dot",
                          isActive ? "welcome-personalising-screen__step-dot--active" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      />
                    )}
                  </span>
                  <span className="welcome-personalising-screen__step-label">{label}</span>
                </li>
              );
            })}
          </ol>
          </div>
        </div>
      </div>
    </section>,
    document.body,
  );
}
