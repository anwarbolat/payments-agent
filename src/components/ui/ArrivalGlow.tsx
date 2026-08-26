import { createElement, type HTMLAttributes, type ReactNode } from "react";
import "./arrival-glow.css";

type ArrivalGlowElement = "article" | "aside" | "div" | "section";

type ArrivalGlowProps = HTMLAttributes<HTMLElement> & {
  active?: boolean;
  as?: ArrivalGlowElement;
  children: ReactNode;
};

/**
 * Adds a brief, reduced-motion-safe Sage AI colour wash to a semantic container.
 * The animation replays whenever the component mounts with `active` enabled.
 */
export default function ArrivalGlow({
  active = true,
  as = "div",
  children,
  className,
  ...rest
}: ArrivalGlowProps) {
  const combinedClassName = [className, active ? "arrival-glow" : null]
    .filter(Boolean)
    .join(" ");

  return createElement(
    as,
    {
      ...rest,
      className: combinedClassName || undefined,
    },
    children,
  );
}
