import { useCallback, useEffect, useState } from "react";
import {
  COPILOT_RESPONSE_LOADER_STYLE_CHANGE_EVENT,
  isCopilotResponseLoaderStyle,
  readCopilotResponseLoaderStyle,
  writeCopilotResponseLoaderStyle,
  type CopilotResponseLoaderStyle,
} from "../utils/copilotResponseLoaderStyle";

/**
 * Shared preference for Copilot’s wait indicator: sparkle GIF, dot circle, or Thinking Orb.
 * Persists so Settings and the chat wait UI stay in sync.
 */
export function useCopilotResponseLoaderStyle(
  defaultStyle: CopilotResponseLoaderStyle = "dots",
) {
  const [style, setStyleState] = useState<CopilotResponseLoaderStyle>(() =>
    typeof window === "undefined"
      ? defaultStyle
      : readCopilotResponseLoaderStyle(defaultStyle),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === "sage-copilot-response-loader-style" &&
        isCopilotResponseLoaderStyle(event.newValue)
      ) {
        setStyleState(event.newValue);
      }
    };
    const onLocalChange = (event: Event) => {
      const detail = (event as CustomEvent<{ style: CopilotResponseLoaderStyle }>)
        .detail;
      if (isCopilotResponseLoaderStyle(detail?.style)) {
        setStyleState(detail.style);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(COPILOT_RESPONSE_LOADER_STYLE_CHANGE_EVENT, onLocalChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(
        COPILOT_RESPONSE_LOADER_STYLE_CHANGE_EVENT,
        onLocalChange,
      );
    };
  }, []);

  const setStyle = useCallback((next: CopilotResponseLoaderStyle) => {
    writeCopilotResponseLoaderStyle(next);
    setStyleState(next);
  }, []);

  return [style, setStyle] as const;
}
