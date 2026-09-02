import { useEffect, type RefObject } from "react";

/** Idle + pointer-driven orb motion used on welcome wizard and personalising screens. */
export default function useWelcomeOrbMotion(surfaceRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
      pointerActiveUntil = performance.now() + 1400;
    };

    const resetOrbPosition = () => {
      pointerActiveUntil = 0;
    };

    surface.addEventListener("pointermove", handlePointerMove, { passive: true });
    surface.addEventListener("pointerleave", resetOrbPosition);
    animationFrame = window.requestAnimationFrame(renderOrbPosition);

    return () => {
      surface.removeEventListener("pointermove", handlePointerMove);
      surface.removeEventListener("pointerleave", resetOrbPosition);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    };
  }, [surfaceRef]);
}
