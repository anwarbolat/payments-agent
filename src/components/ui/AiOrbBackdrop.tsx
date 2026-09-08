import { useRef, type ReactNode } from "react";
import useWelcomeOrbMotion from "../../hooks/useWelcomeOrbMotion";
import ConstellationGrid from "./constellation-grid";
import "./ai-orb-backdrop.css";

type AiOrbBackdropProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

/**
 * Animated Sage AI colour wash — shared by welcome, connectors, and feed v2.
 * Orbs idle-drift and respond subtly to pointer movement when motion is allowed.
 */
export default function AiOrbBackdrop({
  children,
  className,
  contentClassName,
}: AiOrbBackdropProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useWelcomeOrbMotion(surfaceRef);

  return (
    <div
      ref={surfaceRef}
      className={["ai-orb-backdrop", className].filter(Boolean).join(" ")}
    >
      <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--green" aria-hidden />
      <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--violet" aria-hidden />
      <span className="ai-orb-backdrop__orb ai-orb-backdrop__orb--teal" aria-hidden />
      <ConstellationGrid />
      <div className={["ai-orb-backdrop__content", contentClassName].filter(Boolean).join(" ")}>
        {children}
      </div>
    </div>
  );
}
