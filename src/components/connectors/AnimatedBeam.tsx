import { type RefObject, useEffect, useId, useState } from "react";

import "./animated-beam.css";

type BeamPoint = {
  x: number;
  y: number;
};

type AnimatedBeamProps = {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
  curvature?: number;
  reverse?: boolean;
  pulseDelay?: "none" | "short" | "long";
};

function getElementCentre(element: HTMLElement, container: DOMRect): BeamPoint {
  const bounds = element.getBoundingClientRect();

  return {
    x: bounds.left - container.left + bounds.width / 2,
    y: bounds.top - container.top + bounds.height / 2,
  };
}

/**
 * SVG connection line derived from the supplied animated-beam pattern.
 * CSS drives the pulse so the prototype keeps its existing dependency set.
 */
export default function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  pulseDelay = "none",
}: AnimatedBeamProps) {
  const gradientId = `connector-beam-${useId().replaceAll(":", "")}`;
  const [path, setPath] = useState("");
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updatePath = () => {
      const container = containerRef.current;
      const from = fromRef.current;
      const to = toRef.current;
      if (!container || !from || !to) return;

      const containerBounds = container.getBoundingClientRect();
      const start = getElementCentre(from, containerBounds);
      const end = getElementCentre(to, containerBounds);
      const controlX = (start.x + end.x) / 2;
      const controlY = (start.y + end.y) / 2 - curvature;

      setDimensions({
        width: containerBounds.width,
        height: containerBounds.height,
      });
      setPath(`M ${start.x},${start.y} Q ${controlX},${controlY} ${end.x},${end.y}`);
    };

    const observer = new ResizeObserver(updatePath);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener("resize", updatePath);
    updatePath();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePath);
    };
  }, [containerRef, curvature, fromRef, toRef]);

  const pulseClassName = [
    "connector-beam__pulse",
    reverse ? "connector-beam__pulse--reverse" : "",
    pulseDelay !== "none" ? `connector-beam__pulse--delay-${pulseDelay}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className="connector-beam"
      width={dimensions.width}
      height={dimensions.height}
      viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
      aria-hidden="true"
    >
      <path className="connector-beam__track" d={path} pathLength="100" />
      <path
        className={pulseClassName}
        d={path}
        pathLength="100"
        stroke={`url(#${gradientId})`}
      />
      <defs>
        <linearGradient id={gradientId} x1="0%" x2="100%" y1="0%" y2="0%">
          <stop className="connector-beam__gradient-start" />
          <stop className="connector-beam__gradient-middle" offset="50%" />
          <stop className="connector-beam__gradient-end" offset="100%" />
        </linearGradient>
      </defs>
    </svg>
  );
}
