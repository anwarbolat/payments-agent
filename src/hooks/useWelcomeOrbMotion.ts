import { useEffect, type RefObject } from "react";

export type WelcomeOrbMotionProfile = "default" | "organic";

type MotionTuning = {
  spring: number;
  damping: number;
  pointerBlend: number;
  pointerLingerMs: number;
  pointerSmooth: number;
  idleScale: number;
};

const MOTION_TUNING: Record<WelcomeOrbMotionProfile, MotionTuning> = {
  default: {
    spring: 0.022,
    damping: 0.9,
    pointerBlend: 0.035,
    pointerLingerMs: 1400,
    pointerSmooth: 1,
    idleScale: 1,
  },
  organic: {
    spring: 0.013,
    damping: 0.945,
    pointerBlend: 0.02,
    pointerLingerMs: 3600,
    pointerSmooth: 0.07,
    idleScale: 1.08,
  },
};

/** Idle + pointer-driven orb motion used on welcome wizard and personalising screens. */
export default function useWelcomeOrbMotion(
  surfaceRef: RefObject<HTMLElement | null>,
  profile: WelcomeOrbMotionProfile = "default",
  enabled = true,
) {
  useEffect(() => {
    const surface = surfaceRef.current;
    if (
      !enabled ||
      !surface ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const tuning = MOTION_TUNING[profile];
    const isOrganic = profile === "organic";

    let animationFrame: number | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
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

      const idleScale = tuning.idleScale;
      const idleX =
        (Math.sin(time * 0.00011) * 0.46 +
          Math.sin(time * 0.000037 + 1.4) * 0.14 +
          (isOrganic ? Math.sin(time * 0.000019 + 2.1) * 0.09 : 0)) *
        idleScale;
      const idleY =
        (Math.cos(time * 0.00009 + 0.7) * 0.4 +
          Math.sin(time * 0.000043) * 0.12 +
          (isOrganic ? Math.cos(time * 0.000027 + 0.4) * 0.08 : 0)) *
        idleScale;

      if (isOrganic) {
        smoothPointerX += (pointerX - smoothPointerX) * tuning.pointerSmooth * frameScale;
        smoothPointerY += (pointerY - smoothPointerY) * tuning.pointerSmooth * frameScale;
      } else {
        smoothPointerX = pointerX;
        smoothPointerY = pointerY;
      }

      const desiredPointerWeight = time < pointerActiveUntil ? 1 : 0;
      pointerWeight += (desiredPointerWeight - pointerWeight) * tuning.pointerBlend * frameScale;
      const followX = isOrganic ? smoothPointerX : pointerX;
      const followY = isOrganic ? smoothPointerY : pointerY;
      targetX = idleX * (1 - pointerWeight) + followX * pointerWeight;
      targetY = idleY * (1 - pointerWeight) + followY * pointerWeight;

      velocityX += (targetX - currentX) * tuning.spring * frameScale;
      velocityY += (targetY - currentY) * tuning.spring * frameScale;
      velocityX *= Math.pow(tuning.damping, frameScale);
      velocityY *= Math.pow(tuning.damping, frameScale);
      currentX += velocityX * frameScale;
      currentY += velocityY * frameScale;

      surface.style.setProperty("--welcome-orb-x", `${currentX * 86}px`);
      surface.style.setProperty("--welcome-orb-y", `${currentY * 62}px`);
      surface.style.setProperty("--welcome-orb-x-far", `${currentX * 122}px`);
      surface.style.setProperty("--welcome-orb-y-far", `${currentY * 88}px`);
      surface.style.setProperty("--welcome-orb-x-reverse", `${currentX * -56}px`);
      surface.style.setProperty("--welcome-orb-y-reverse", `${currentY * -40}px`);

      animationFrame = window.requestAnimationFrame(renderOrbPosition);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const bounds = surface.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      pointerActiveUntil = performance.now() + tuning.pointerLingerMs;
    };

    const resetOrbPosition = () => {
      pointerActiveUntil = 0;
      pointerX = 0;
      pointerY = 0;
    };

    surface.addEventListener("pointermove", handlePointerMove, { passive: true });
    surface.addEventListener("pointerleave", resetOrbPosition);
    animationFrame = window.requestAnimationFrame(renderOrbPosition);

    return () => {
      surface.removeEventListener("pointermove", handlePointerMove);
      surface.removeEventListener("pointerleave", resetOrbPosition);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    };
  }, [enabled, profile, surfaceRef]);
}
