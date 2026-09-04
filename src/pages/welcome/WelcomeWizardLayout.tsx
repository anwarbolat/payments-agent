import { useRef, type ReactNode } from "react";
import OnboardingSageLogo from "../../components/onboarding/OnboardingSageLogo";
import ConstellationGrid from "../../components/ui/constellation-grid";
import useWelcomeOrbMotion from "../../hooks/useWelcomeOrbMotion";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import "../../styles/onboarding-shell.css";
import "./welcome-page.css";

type WelcomeWizardLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export default function WelcomeWizardLayout({
  title,
  subtitle,
  children,
}: WelcomeWizardLayoutProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useWelcomeOrbMotion(surfaceRef);

  return (
    <div
      ref={surfaceRef}
      className="welcome-page welcome-page--wizard onboarding-shell welcome-page--ready"
    >
      <span className="welcome-page__orb welcome-page__orb--green" aria-hidden />
      <span className="welcome-page__orb welcome-page__orb--violet" aria-hidden />
      <span className="welcome-page__orb welcome-page__orb--teal" aria-hidden />
      <ConstellationGrid />

      <div className="onboarding-shell__foreground">
        <OnboardingSageLogo />

        <div className="onboarding-shell__column">
          <header className="onboarding-shell__heading">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>

          <div className="onboarding-shell__panel">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function getWelcomeFirstName() {
  return PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
}
