import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import usePointerOrbMotion from "../../hooks/usePointerOrbMotion";
import LiquidText from "../ui/LiquidText";
import ConstellationGrid from "../ui/constellation-grid";
import ExperienceBenefitCarousel from "./ExperienceBenefitCarousel";
import "./experience-loading-screen.css";

const EXPERIENCE_HOLD_MS = 10_000;
const EXPERIENCE_EXIT_MS = 760;
const LIQUID_HEADLINE = ["Sage Copilot", "Confidence\nthat businesses are built on"] as const;

/** Set to true to show the full-screen benefit carousel between sign-up and welcome. */
export const EXPERIENCE_LOADING_SCREEN_ENABLED = false;

type ExperienceLoadingScreenProps = {
  onComplete: () => void;
};

export default function ExperienceLoadingScreen({ onComplete }: ExperienceLoadingScreenProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [followsBrandSplash] = useState(() => Boolean(document.getElementById("sage-splash")));
  const screenRef = useRef<HTMLElement>(null);
  const orbMovements = useMemo(() => [
    { xProperty: "--green-orb-x", yProperty: "--green-orb-y", xDistance: 170, yDistance: 128 },
    { xProperty: "--violet-orb-x", yProperty: "--violet-orb-y", xDistance: 230, yDistance: 172 },
  ], []);
  usePointerOrbMotion(screenRef, orbMovements);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    let exitTimer: number | null = null;
    document.body.style.overflow = "hidden";

    const holdTimer = window.setTimeout(() => {
      setIsLeaving(true);
      exitTimer = window.setTimeout(onComplete, EXPERIENCE_EXIT_MS);
    }, EXPERIENCE_HOLD_MS);

    return () => {
      window.clearTimeout(holdTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [onComplete]);

  return createPortal(
    <section
      ref={screenRef}
      className={[
        "experience-loading-screen",
        followsBrandSplash ? "experience-loading-screen--after-brand-splash" : "",
        isLeaving ? "experience-loading-screen--leaving" : "",
      ].filter(Boolean).join(" ")}
      aria-labelledby="experience-loading-title"
    >
      <div className="experience-loading-screen__green-glow" aria-hidden />
      <div className="experience-loading-screen__violet-glow" aria-hidden />
      <div className="experience-loading-screen__teal-wash" aria-hidden />
      <ConstellationGrid tone="dark" />

      <div className="experience-loading-screen__content">
        <div className="experience-loading-screen__intro">
          <img
            className="experience-loading-screen__logo"
            src="/copilot-logo.svg"
            alt="Sage Copilot"
            width="64"
            height="64"
          />
          <h1 id="experience-loading-title" className="experience-loading-screen__heading">
            <LiquidText
              texts={LIQUID_HEADLINE}
              ariaLabel="Confidence that businesses are built on"
              playOnce
              startDelayMs={followsBrandSplash ? 2_400 : 1_800}
            />
          </h1>
        </div>

        <ExperienceBenefitCarousel />
      </div>

      <small className="experience-loading-screen__copyright">© 2026 Sage Group plc</small>
    </section>,
    document.body,
  );
}
