import { useEffect, type RefObject } from "react";

type OrbMovement = {
  xProperty: string;
  yProperty: string;
  xDistance: number;
  yDistance: number;
};

export default function usePointerOrbMotion(
  surfaceRef: RefObject<HTMLElement | null>,
  movements: OrbMovement[],
  enabled = true,
) {
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;

    const clearPosition = () => {
      movements.forEach(({ xProperty, yProperty }) => {
        surface.style.removeProperty(xProperty);
        surface.style.removeProperty(yProperty);
      });
    };

    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clearPosition();
      return;
    }

    let animationFrame: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let previousTime = performance.now();

    const renderPosition = (time: number) => {
      const frameScale = Math.min((time - previousTime) / (1000 / 60), 2);
      previousTime = time;
      velocityX += (targetX - currentX) * 0.022 * frameScale;
      velocityY += (targetY - currentY) * 0.022 * frameScale;
      velocityX *= Math.pow(0.9, frameScale);
      velocityY *= Math.pow(0.9, frameScale);
      currentX += velocityX * frameScale;
      currentY += velocityY * frameScale;

      movements.forEach(({ xProperty, yProperty, xDistance, yDistance }) => {
        surface.style.setProperty(xProperty, `${currentX * xDistance}px`);
        surface.style.setProperty(yProperty, `${currentY * yDistance}px`);
      });

      if (
        Math.abs(targetX - currentX) > 0.001 ||
        Math.abs(targetY - currentY) > 0.001 ||
        Math.abs(velocityX) > 0.0005 ||
        Math.abs(velocityY) > 0.0005
      ) {
        animationFrame = window.requestAnimationFrame(renderPosition);
      } else {
        animationFrame = null;
      }
    };

    const requestPosition = () => {
      if (animationFrame === null) {
        previousTime = performance.now();
        animationFrame = window.requestAnimationFrame(renderPosition);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = surface.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      requestPosition();
    };

    const resetPosition = () => {
      targetX = 0;
      targetY = 0;
      requestPosition();
    };

    surface.addEventListener("pointermove", handlePointerMove, { passive: true });
    surface.addEventListener("pointerleave", resetPosition);
    return () => {
      surface.removeEventListener("pointermove", handlePointerMove);
      surface.removeEventListener("pointerleave", resetPosition);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      clearPosition();
    };
  }, [enabled, movements, surfaceRef]);
}
