import { useRef, type ReactNode } from "react";
import useWelcomeOrbMotion, {
  type WelcomeOrbMotionProfile,
} from "../../hooks/useWelcomeOrbMotion";
import ConstellationGrid from "./constellation-grid";
import "./ai-orb-backdrop.css";

type AiOrbBackdropProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Soft colour orbs behind content — off for flat canvases */
  showOrbs?: boolean;
  /** Pointer / idle orb motion — independent of whether orbs are painted */
  enableOrbMotion?: boolean;
  /** Interactive dot grid — off when only a flat canvas is needed */
  showConstellationGrid?: boolean;
  constellationGridClassName?: string;
  constellationGridVisibility?: "default" | "strong" | "hero";
  /** Paint the grid above page content (still pointer-events: none on the grid) */
  constellationGridOnTop?: boolean;
  /** `organic` — slower, smoothed pointer follow for feed hero wash */
  motionProfile?: WelcomeOrbMotionProfile;
};

/**
 * Animated Sage AI colour wash — shared by welcome, connectors, and feed v2.
 * Orbs idle-drift and respond subtly to pointer movement when motion is allowed.
 */
export default function AiOrbBackdrop({
  children,
  className,
  contentClassName,
  showOrbs = true,
  enableOrbMotion = true,
  showConstellationGrid = true,
  constellationGridClassName,
  constellationGridVisibility = "default",
  constellationGridOnTop = false,
  motionProfile = "default",
}: AiOrbBackdropProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useWelcomeOrbMotion(surfaceRef, motionProfile, showOrbs && enableOrbMotion);

  return (
    <div
      ref={surfaceRef}
      className={["ai-orb-backdrop", className].filter(Boolean).join(" ")}
    >
      {showOrbs ? (
        <>
          <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--green" aria-hidden />
          <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--violet" aria-hidden />
          <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--teal" aria-hidden />
        </>
      ) : null}
      {showConstellationGrid && !constellationGridOnTop ? (
        <ConstellationGrid
          className={constellationGridClassName}
          visibility={constellationGridVisibility}
        />
      ) : null}
      <div className={["ai-orb-backdrop__content", contentClassName].filter(Boolean).join(" ")}>
        {children}
      </div>
      {showConstellationGrid && constellationGridOnTop ? (
        <ConstellationGrid
          className={constellationGridClassName}
          visibility={constellationGridVisibility}
        />
      ) : null}
    </div>
  );
}
