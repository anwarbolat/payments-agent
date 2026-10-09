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
  /** Preview mode for settings cards. */
  preview?: boolean;
};

/**
 * Shared wait indicator for chat and Settings previews.
 * Style comes from the Response loader preference (GIF / dots).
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
