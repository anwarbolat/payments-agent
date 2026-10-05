import { Orb, type OrbState } from "@yogesharc/thinking-orbs";
import sparkleIcon from "../../assets/sparkle-loading.png";
import type { CopilotLoadingKind } from "./constants";
import type { CopilotResponseLoaderStyle } from "../../utils/copilotResponseLoaderStyle";
import CopilotResponseLoader from "./CopilotResponseLoader";

type CopilotWaitIndicatorProps = {
  style: CopilotResponseLoaderStyle;
  /** 0 analysing · 1 fetching · 2 preparing — ignored when kind is navigate */
  phase?: number;
  /** reply = three-phase wait · navigate = single “Taking you there…” */
  kind?: CopilotLoadingKind;
  /** Preview mode keeps Orb labelled for settings cards. */
  preview?: boolean;
};

function clampPhase(phase: number): 0 | 1 | 2 {
  if (phase <= 0) return 0;
  if (phase >= 2) return 2;
  return 1;
}

/** Map reply wait phases onto Thinking Orbs agent states. */
function orbStateForPhase(phase: number): OrbState {
  const resolved = clampPhase(phase);
  if (resolved === 0) return "reasoning";
  if (resolved === 2) return "working";
  return "searching";
}

const ORB_PHASE_CLASS = {
  0: "sage-copilot-wait-indicator__orb--analysing",
  1: "sage-copilot-wait-indicator__orb--fetching",
  2: "sage-copilot-wait-indicator__orb--preparing",
} as const;

/**
 * Shared wait indicator for chat and Settings previews.
 * Style comes from the Response loader preference (GIF / dots / Orb).
 */
export default function CopilotWaitIndicator({
  style,
  phase = 0,
  kind = "reply",
  preview = false,
}: CopilotWaitIndicatorProps) {
  if (style === "dots") {
    // Navigate wait stays on one motion — no analysing→preparing cycle.
    return (
      <CopilotResponseLoader
        phase={kind === "navigate" ? 1 : phase}
        size={preview ? 24 : 28}
      />
    );
  }

  if (style === "orb") {
    if (kind === "navigate") {
      // Distinct from reply phases (reasoning / searching / working): background spiral.
      return (
        <span className="sage-copilot-wait-indicator__orb sage-copilot-wait-indicator__orb--navigate">
          <Orb
            state="background"
            variant="spiral"
            size={preview ? 22 : 24}
            density={0.55}
            dotSize={1.45}
            label={preview ? "Orb loader preview" : undefined}
          />
        </span>
      );
    }

    const resolvedPhase = clampPhase(phase);
    return (
      <span
        className={`sage-copilot-wait-indicator__orb ${ORB_PHASE_CLASS[resolvedPhase]}`}
      >
        <Orb
          state={orbStateForPhase(resolvedPhase)}
          size={preview ? 22 : 24}
          density={0.55}
          dotSize={1.45}
          label={preview ? "Orb loader preview" : undefined}
        />
      </span>
    );
  }

  return (
    <img
      src={sparkleIcon}
      alt=""
      className={
        preview
          ? "sparkle-loading-icon sparkle-loading-icon--preview"
          : "sparkle-loading-icon"
      }
    />
  );
}
