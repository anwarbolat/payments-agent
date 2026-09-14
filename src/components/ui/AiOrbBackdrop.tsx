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
  /** Interactive dot grid — off on Business feed v2 where only the colour wash is needed */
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
  showConstellationGrid = true,
  constellationGridClassName,
  constellationGridVisibility = "default",
  constellationGridOnTop = false,
  motionProfile = "default",
}: AiOrbBackdropProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useWelcomeOrbMotion(surfaceRef, motionProfile);

  return (
    <div
      ref={surfaceRef}
      className={["ai-orb-backdrop", className].filter(Boolean).join(" ")}
    >
      <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--green" aria-hidden />
      <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--violet" aria-hidden />
      <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--teal" aria-hidden />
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
