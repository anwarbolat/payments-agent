import { useEffect, useRef, useState } from "react";
import {
  AGENT_HUB_COMPOSER_PLACEHOLDER_BASE,
  AGENT_HUB_COMPOSER_PLACEHOLDER_CONNECTOR,
} from "../data/agentHubComposerPlaceholderExamples";

const TYPE_MS = 52;
const TYPE_SPACE_MS = 36;
const DELETE_MS = 28;
const HOLD_FULL_MS = 2400;
const HOLD_BASE_MS = 650;
const TYPE_JITTER_MS = 14;

type UseComposerTypewriterPlaceholderOptions = {
  examples: readonly string[];
  paused: boolean;
  enabled: boolean;
  /** Shown while paused (focus, typing, menus open). */
  staticPlaceholder: string;
  base?: string;
  connector?: string;
};

function typingDelay(character: string): number {
  const base = character === " " ? TYPE_SPACE_MS : TYPE_MS;
  return base + Math.random() * TYPE_JITTER_MS;
}

/**
 * Cycles placeholder copy: “Ask Sage Copilot” → types “ to …example” → holds → deletes back to base.
 */
export function useComposerTypewriterPlaceholder({
  examples,
  paused,
  enabled,
  staticPlaceholder,
  base = AGENT_HUB_COMPOSER_PLACEHOLDER_BASE,
  connector = AGENT_HUB_COMPOSER_PLACEHOLDER_CONNECTOR,
}: UseComposerTypewriterPlaceholderOptions): string {
  const [displayText, setDisplayText] = useState(base);
  const exampleIndexRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!enabled || examples.length === 0) {
      setDisplayText(staticPlaceholder);
      return;
    }

    if (paused) {
      setDisplayText(staticPlaceholder);
      return;
    }

    let cancelled = false;

    const schedule = (step: () => void, delayMs: number) => {
      timeoutRef.current = window.setTimeout(() => {
        if (!cancelled) {
          step();
        }
      }, delayMs);
    };

    const currentSuffix = () => examples[exampleIndexRef.current % examples.length] ?? "";

    const typeSuffix = (charIndex: number) => {
      const suffix = connector + currentSuffix();
      if (charIndex >= suffix.length) {
        schedule(() => deleteSuffix(suffix.length), HOLD_FULL_MS);
        return;
      }

      setDisplayText(base + suffix.slice(0, charIndex + 1));
      schedule(() => typeSuffix(charIndex + 1), typingDelay(suffix[charIndex] ?? ""));
    };

    const deleteSuffix = (remainingLength: number) => {
      if (remainingLength <= 0) {
        setDisplayText(base);
        exampleIndexRef.current = (exampleIndexRef.current + 1) % examples.length;
        schedule(() => typeSuffix(0), HOLD_BASE_MS);
        return;
      }

      const suffix = connector + currentSuffix();
      setDisplayText(base + suffix.slice(0, remainingLength - 1));
      schedule(() => deleteSuffix(remainingLength - 1), DELETE_MS);
    };

    setDisplayText(base);
    schedule(() => typeSuffix(0), HOLD_BASE_MS);

    return () => {
      cancelled = true;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [base, connector, enabled, examples, paused, staticPlaceholder]);

  return displayText;
}
