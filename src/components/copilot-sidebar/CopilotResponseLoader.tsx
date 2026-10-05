import type { CSSProperties } from "react";

export type CopilotLoaderPhase = 0 | 1 | 2;

type CopilotResponseLoaderProps = {
  /** 0 analysing · 1 fetching · 2 preparing */
  phase: number;
  size?: number;
};

const PHASE_CLASS: Record<CopilotLoaderPhase, string> = {
  0: "sage-copilot-response-loader--analysing",
  1: "sage-copilot-response-loader--fetching",
  2: "sage-copilot-response-loader--preparing",
};

const CANVAS = 40;
const CENTER = CANVAS / 2;
/** Tight ring radius so the circle reads clearly at 28px. */
const RING_RADIUS = 9;

type Dot = {
  cx: number;
  cy: number;
  /** 0 left · 1 middle · 2 right — for analysing scan */
  column: number;
  /** 0 outer ring · 1 centre — for fetching radar */
  ring: number;
  /** Sequential order for preparing (clockwise from top, centre last) */
  writeIndex: number;
};

/**
 * One centre + eight outer dots, equally spaced from 12 o’clock clockwise.
 */
function buildCircleDots(): readonly Dot[] {
  const outer = Array.from({ length: 8 }, (_, index) => {
    // Start at top (−90°), step 45° clockwise
    const angle = (-Math.PI / 2) + (index * Math.PI) / 4;
    const cx = CENTER + RING_RADIUS * Math.cos(angle);
    const cy = CENTER + RING_RADIUS * Math.sin(angle);
    // Map x into left / mid / right bands for the scan
    const column = cx < CENTER - 2 ? 0 : cx > CENTER + 2 ? 2 : 1;
    return { cx, cy, column, ring: 0, writeIndex: index };
  });

  return [
    ...outer,
    {
      cx: CENTER,
      cy: CENTER,
      column: 1,
      ring: 1,
      writeIndex: 8,
    },
  ];
}

const DOTS = buildCircleDots();

function clampPhase(phase: number): CopilotLoaderPhase {
  if (phase <= 0) return 0;
  if (phase >= 2) return 2;
  return 1;
}

function getDotVars(dot: Dot): CSSProperties {
  return {
    "--copilot-loader-column": dot.column,
    "--copilot-loader-ring": dot.ring,
    "--copilot-loader-write-index": dot.writeIndex,
  } as CSSProperties;
}

/**
 * Dot-circle Copilot wait indicator — phase-specific motion:
 * analysing (scan) · fetching (inward radar) · preparing (clockwise write).
 */
export default function CopilotResponseLoader({
  phase,
  size = 28,
}: CopilotResponseLoaderProps) {
  const resolvedPhase = clampPhase(phase);

  return (
    <div
      className={`sage-copilot-response-loader ${PHASE_CLASS[resolvedPhase]}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        className="sage-copilot-response-loader__svg"
        viewBox={`0 0 ${CANVAS} ${CANVAS}`}
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {DOTS.map((dot) => (
          <circle
            key={`${dot.writeIndex}-${dot.cx.toFixed(1)}-${dot.cy.toFixed(1)}`}
            className="sage-copilot-response-loader__dot"
            cx={dot.cx}
            cy={dot.cy}
            r="2.4"
            style={getDotVars(dot)}
          />
        ))}
      </svg>
    </div>
  );
}
