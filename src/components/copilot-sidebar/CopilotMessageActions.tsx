import { useEffect, useRef, useState } from "react";
import {
  IconCheck,
  IconClipboard,
  IconThumbDown,
  IconThumbUp,
} from "@tabler/icons-react";
import CompactHoverLabel from "../product-shell/CompactHoverLabel";
import ShellIcon from "../product-shell/ShellIcon";
import type { CopilotMessage } from "./types";
import {
  MOCK_FOLLOW_UP_RESPONSE,
  MOCK_INITIAL_RESPONSE,
} from "../../data/profitTrendMockData";

type Feedback = "up" | "down" | null;

type CopilotMessageActionsProps = {
  message: CopilotMessage;
  feedbackOnly?: boolean;
};

/** How long the tick stays before the clipboard returns. */
const COPIED_FEEDBACK_MS = 1600;

/** Plain-text fallback when the bubble is structured (e.g. profit trend) rather than a string. */
function getCopyText(message: CopilotMessage): string {
  if (message.content.trim()) {
    return message.content;
  }

  if (message.profitTrend?.variant === "initial") {
    const copy = MOCK_INITIAL_RESPONSE;
    return [
      copy.headline,
      "You made £8,400 profit in September, up from £5,200 in April, an increase of around 62%.",
      copy.dipNote,
      copy.insightTitle,
      "Your strongest growth was between August and September, when profit increased by £1,000. September was also your most profitable month in this period.",
    ].join("\n\n");
  }

  if (message.profitTrend?.variant === "follow-up") {
    const copy = MOCK_FOLLOW_UP_RESPONSE;
    return [
      copy.headline,
      copy.intro,
      "Income increased from £18,900 to £23,600",
      "Expenses increased from £13,700 to £15,200",
      "This resulted in profit increasing from £5,200 to £8,400",
      copy.biggestChangesTitle,
      "Sales income: +£4,100",
      "Operating expenses: +£900",
      "Software and subscriptions: +£300",
    ].join("\n");
  }

  return message.cardTitle ?? "";
}

/**
 * Compact message actions under every Copilot reply (copy + feedback).
 * Sits above suggested follow-up chips; left-aligned.
 * Hover labels match the product nav / header compact tooltip.
 */
export function CopilotMessageActions({ message, feedbackOnly = false }: CopilotMessageActionsProps) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [copied, setCopied] = useState(false);
  const copiedResetRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedResetRef.current !== null) {
        window.clearTimeout(copiedResetRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const text = getCopyText(message);
    if (!text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      if (copiedResetRef.current !== null) {
        window.clearTimeout(copiedResetRef.current);
      }
      setCopied(true);
      copiedResetRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedResetRef.current = null;
      }, COPIED_FEEDBACK_MS);
    } catch {
      // PROTOTYPE: clipboard may be blocked in some preview contexts
    }
  };

  return (
    <div
      className="sage-copilot-message-actions"
      role="group"
      aria-label="Message actions"
    >
      {!feedbackOnly ? (
        <>
          <CompactHoverLabel label={copied ? "Copied" : "Copy"} placement="top">
            <button
              type="button"
              className={`sage-copilot-message-actions__btn${
                copied ? " sage-copilot-message-actions__btn--copied" : ""
              }`}
              aria-label={copied ? "Copied" : "Copy response"}
              onClick={handleCopy}
            >
              <span
                key={copied ? "check" : "clipboard"}
                className={`sage-copilot-message-actions__icon${
                  copied ? " sage-copilot-message-actions__icon--confirm" : ""
                }`}
                aria-hidden="true"
              >
                <ShellIcon icon={copied ? IconCheck : IconClipboard} size={18} />
              </span>
            </button>
          </CompactHoverLabel>
          <span className="sage-copilot-message-actions__status" aria-live="polite">
            {copied ? "Copied to clipboard" : ""}
          </span>
        </>
      ) : null}
      <CompactHoverLabel label="Good response" placement="top">
        <button
          type="button"
          className={`sage-copilot-message-actions__btn${
            feedback === "up" ? " sage-copilot-message-actions__btn--active" : ""
          }`}
          aria-label="Good response"
          aria-pressed={feedback === "up"}
          onClick={() => setFeedback((current) => (current === "up" ? null : "up"))}
        >
          <ShellIcon icon={IconThumbUp} size={18} />
        </button>
      </CompactHoverLabel>
      <CompactHoverLabel label="Poor response" placement="top">
        <button
          type="button"
          className={`sage-copilot-message-actions__btn${
            feedback === "down" ? " sage-copilot-message-actions__btn--active" : ""
          }`}
          aria-label="Poor response"
          aria-pressed={feedback === "down"}
          onClick={() => setFeedback((current) => (current === "down" ? null : "down"))}
        >
          <ShellIcon icon={IconThumbDown} size={18} />
        </button>
      </CompactHoverLabel>
    </div>
  );
}
