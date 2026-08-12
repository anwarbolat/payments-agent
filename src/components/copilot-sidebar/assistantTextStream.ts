/** Loader phases run at 0 ms, 1 s, and 2 s — response streams after this pause */
export const ASSISTANT_STREAM_THINKING_MS = 2800;

/** Interval between streamed chunks — higher = slower ticker */
export const ASSISTANT_STREAM_CHUNK_MS = 38;

export type CopilotResponsePhase = "idle" | "thinking" | "streaming";

/** Split assistant copy into small chunks for a ticker-style reveal */
export function buildAssistantStreamChunks(text: string): string[] {
  if (!text) return [];

  const chunks: string[] = [];
  const parts = text.split(/(\s+)/);

  for (const part of parts) {
    if (!part) continue;
    if (part.length <= 10) {
      chunks.push(part);
      continue;
    }

    for (let index = 0; index < part.length; index += 3) {
      chunks.push(part.slice(index, index + 3));
    }
  }

  return chunks;
}

export function getVisibleAssistantText(fullText: string, visibleLength: number): string {
  return fullText.slice(0, Math.min(visibleLength, fullText.length));
}

export function isMessageActivelyStreaming(
  messageIndex: number,
  streamingMessageIndex: number | null,
  responsePhase: CopilotResponsePhase,
): boolean {
  return responsePhase === "streaming" && streamingMessageIndex === messageIndex;
}
