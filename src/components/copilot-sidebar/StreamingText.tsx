/** Splits text into words, keeping trailing whitespace so joins read naturally. */
export const toStreamWords = (text: string) => text.match(/\S+\s*/g) ?? [];

/*
 * PROTOTYPE: simulated streaming pace, tuned to feel like Claude — roughly
 * 18–22 words per second with a slightly uneven rhythm and a beat after each
 * sentence. Real responses would arrive at whatever pace the API streams.
 */
const STREAM_WORD_BASE_MS = 40;
const STREAM_WORD_JITTER_MS = 30;
const STREAM_SENTENCE_PAUSE_MS = 160;
const STREAM_CLAUSE_PAUSE_MS = 60;

/** Delay before revealing the next word, based on the word just shown. */
export function getStreamDelayMs(lastWord?: string): number {
  const jitter = Math.random() * STREAM_WORD_JITTER_MS;
  const trimmed = lastWord?.trimEnd() ?? "";
  if (/[.!?:]$/.test(trimmed)) return STREAM_WORD_BASE_MS + jitter + STREAM_SENTENCE_PAUSE_MS;
  if (/[,;]$/.test(trimmed)) return STREAM_WORD_BASE_MS + jitter + STREAM_CLAUSE_PAUSE_MS;
  return STREAM_WORD_BASE_MS + jitter;
}

/**
 * While streaming, each word is its own span keyed by position, so only newly
 * appended words mount and play the fade-in — earlier words stay settled.
 */
export function StreamingText({ text, streaming }: { text: string; streaming?: boolean }) {
  if (!streaming) return <>{text}</>;
  return (
    <>
      {toStreamWords(text).map((word, index) => (
        <span key={index} className="sage-copilot-stream-word">
          {word}
        </span>
      ))}
    </>
  );
}
