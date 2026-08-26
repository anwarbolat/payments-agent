import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconUser } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import usePointerOrbMotion from "../../hooks/usePointerOrbMotion";
import WelcomeActivityDialog from "./WelcomeActivityDialog";
import WelcomeDescriptionForm from "./WelcomeDescriptionForm";
import WelcomeOptionsMenu from "./WelcomeOptionsMenu";
import "./welcome-page.css";

export default function WelcomePage() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLElement>(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [backgroundAnimationEnabled, setBackgroundAnimationEnabled] = useState(true);
  const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
  const orbMovements = useMemo(() => [
    { xProperty: "--welcome-orb-x", yProperty: "--welcome-orb-y", xDistance: 86, yDistance: 62 },
    { xProperty: "--welcome-orb-x-far", yProperty: "--welcome-orb-y-far", xDistance: 122, yDistance: 88 },
    { xProperty: "--welcome-orb-x-reverse", yProperty: "--welcome-orb-y-reverse", xDistance: -56, yDistance: -40 },
  ], []);
  usePointerOrbMotion(canvasRef, orbMovements, backgroundAnimationEnabled);

  const continueToProduct = () => {
    // PROTOTYPE: the downstream personalised Copilot journey is deliberately not
    // imported yet; this temporary handoff preserves the existing product home.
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
            ref={canvasRef}
            className={`welcome-page__canvas${
              backgroundAnimationEnabled ? "" : " welcome-page__canvas--plain"
            }`}
          >
            {backgroundAnimationEnabled ? (
              <>
                <span className="welcome-page__orb welcome-page__orb--green" aria-hidden />
                <span className="welcome-page__orb welcome-page__orb--violet" aria-hidden />
                <span className="welcome-page__orb welcome-page__orb--teal" aria-hidden />
              </>
            ) : null}

            <div className="welcome-page__content">
              <WelcomeDescriptionForm onComplete={continueToProduct} />
            </div>
          </main>
        </div>
      </div>

      <WelcomeActivityDialog open={activityOpen} onClose={() => setActivityOpen(false)} />
    </div>
  );
}
