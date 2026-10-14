import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CopilotMessage } from "./types";
import { getProfitTrendStreamWords } from "./ProfitTrendResponse";
import { getStreamDelayMs, toStreamWords } from "./StreamingText";

/** Larger batches are seeded threads (resumed workflows, demos) — show them instantly. */
const MAX_LIVE_BATCH_SIZE = 3;

/** Structured replies own their copy in the renderer; plain replies stream `content`. */
function getStreamWords(message: CopilotMessage): string[] {
  if (message.profitTrend) return getProfitTrendStreamWords(message.profitTrend);
  return toStreamWords(message.content);
}

function getStreamWordCount(message: CopilotMessage): number {
  return getStreamWords(message).length;
}

function isStreamableReply(message: CopilotMessage): boolean {
  return (
    message.role === "assistant" &&
    !message.streaming &&
    (!message.speaker || message.speaker.id === "copilot") &&
    getStreamWordCount(message) > 0
  );
}

/**
 * While text is streaming, only the bubble shell and words are shown. Cards,
 * charts, sources and actions arrive once the text finishes — like Claude.
 * Structured replies (profit trend) stream their own sections in order.
 */
function toStreamingMessage(message: CopilotMessage, revealedWords: number): CopilotMessage {
  return {
    role: message.role,
    speaker: message.speaker,
    workflowId: message.workflowId,
    workflowStepId: message.workflowStepId,
    content: toStreamWords(message.content).slice(0, revealedWords).join("").trimEnd(),
    streaming: true,
    ...(message.profitTrend
      ? { profitTrend: message.profitTrend, streamedWordCount: revealedWords }
      : {}),
  };
}

/**
 * PROTOTYPE: simulates token streaming for every Copilot reply on the display
 * side, so each workflow doesn't need its own timers. Replace with real
 * streamed responses from the Copilot API.
 *
 * Replies that arrive while another is still streaming queue behind it so the
 * thread always reads in order. A new user turn flushes everything instantly.
 */
export function useStreamedReplies(
  messages: CopilotMessage[],
  resetKey?: string,
): CopilotMessage[] {
  const [activeReveal, setActiveReveal] = useState<{ index: number; words: number } | null>(null);
  const queueRef = useRef<number[]>([]);
  const previousLengthRef = useRef(messages.length);
  const resetKeyRef = useRef(resetKey);
  /** Recents / seeded threads load in one batch — show instantly until the user sends again. */
  const suppressStreamingRef = useRef(false);

  useLayoutEffect(() => {
    const previousLength = previousLengthRef.current;
    previousLengthRef.current = messages.length;

    if (resetKeyRef.current !== resetKey || messages.length < previousLength) {
      resetKeyRef.current = resetKey;
      queueRef.current = [];
      setActiveReveal(null);
      suppressStreamingRef.current = true;
      return;
    }

    const addedCount = messages.length - previousLength;
    if (addedCount <= 0) return;

    const latestMessage = messages[messages.length - 1];
    if (addedCount > 0 && latestMessage?.role === "user") {
      suppressStreamingRef.current = false;
      queueRef.current = [];
      setActiveReveal(null);
    }

    if (suppressStreamingRef.current || addedCount > MAX_LIVE_BATCH_SIZE) {
      return;
    }

    let lastUserIndex = -1;
    for (let index = messages.length - 1; index >= previousLength; index -= 1) {
      if (messages[index].role === "user") {
        lastUserIndex = index;
        break;
      }
    }
    if (lastUserIndex >= 0) {
      queueRef.current = [];
      setActiveReveal(null);
    }

    for (let index = Math.max(previousLength, lastUserIndex + 1); index < messages.length; index += 1) {
      if (isStreamableReply(messages[index])) {
        queueRef.current.push(index);
      }
    }

    setActiveReveal((current) => {
      if (current || queueRef.current.length === 0) return current;
      return { index: queueRef.current.shift()!, words: 1 };
    });
  }, [messages, resetKey]);

  useEffect(() => {
    if (!activeReveal) return;
    const message = messages[activeReveal.index];
    const words = message ? getStreamWords(message) : [];
    const timer = window.setTimeout(() => {
      if (activeReveal.words >= words.length) {
        const nextIndex = queueRef.current.shift();
        setActiveReveal(nextIndex === undefined ? null : { index: nextIndex, words: 1 });
        return;
      }
      setActiveReveal({ index: activeReveal.index, words: activeReveal.words + 1 });
    }, getStreamDelayMs(words[activeReveal.words - 1]));
    return () => window.clearTimeout(timer);
  }, [activeReveal, messages]);

  return useMemo(() => {
    if (!activeReveal || !messages[activeReveal.index]) return messages;
    const visible = messages.slice(0, activeReveal.index + 1);
    visible[activeReveal.index] = toStreamingMessage(
      messages[activeReveal.index],
      activeReveal.words,
    );
    return visible;
  }, [messages, activeReveal]);
}
