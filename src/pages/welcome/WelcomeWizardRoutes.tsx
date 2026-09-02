import { useCallback, useEffect, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import WelcomePersonalisingScreen from "./WelcomePersonalisingScreen";
import { useWelcomeWizard } from "./WelcomeWizardContext";
import { getWelcomeFirstName } from "./WelcomeWizardLayout";
import { WELCOME_POST_PERSONALISATION_REVEAL_MS } from "./welcomePersonalisingSteps";
import { WELCOME_ROUTES } from "./welcomeRoutes";

export default function WelcomeWizardRoutes() {
  const navigate = useNavigate();
  const revealStartedAtRef = useRef<number | null>(null);
  const {
    personalisingActive,
    endPersonalisation,
    beginPostPersonalisationReveal,
    endPostPersonalisationReveal,
  } = useWelcomeWizard();
  const firstName = getWelcomeFirstName();

  useEffect(() => {
    return () => {
      endPostPersonalisationReveal();
    };
  }, [endPostPersonalisationReveal]);

  const handleReadyToReveal = useCallback(() => {
    revealStartedAtRef.current = performance.now();
    beginPostPersonalisationReveal();
    navigate(WELCOME_ROUTES.gettingStarted, { replace: true });
  }, [beginPostPersonalisationReveal, navigate]);

  const handlePersonalisationComplete = useCallback(() => {
    endPersonalisation();

    const startedAt = revealStartedAtRef.current ?? performance.now();
    const remaining = Math.max(
      0,
      WELCOME_POST_PERSONALISATION_REVEAL_MS - (performance.now() - startedAt),
    );

    window.setTimeout(endPostPersonalisationReveal, remaining);
  }, [endPersonalisation, endPostPersonalisationReveal]);

  return (
    <>
      <Outlet />
      {personalisingActive ? (
        <WelcomePersonalisingScreen
          firstName={firstName}
          onReadyToReveal={handleReadyToReveal}
          onComplete={handlePersonalisationComplete}
        />
      ) : null}
    </>
  );
}
