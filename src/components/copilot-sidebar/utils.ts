/** Served from `public/sounds/` (Sage product capture cue) */
const MIC_BUTTON_SOUND_URL = `${import.meta.env.BASE_URL}sounds/Sage_Captured.mp3`;

export function playMicButtonSound() {
  try {
    const audio = new Audio(MIC_BUTTON_SOUND_URL);
    void audio.play().catch(() => {
      /* Playback blocked or decode error */
    });
  } catch {
    /* ignore */
  }
}

/** Pick n random items from array without replacement (Fisher–Yates slice). */
export function pickRandom<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i >= 0 && copy.length > n; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

export function focusCopilotTextarea() {
  const textarea = document.getElementById(
    "copilot-question-textarea"
  ) as HTMLTextAreaElement | null;
  if (!textarea?.isConnected || textarea.disabled) return;
  try {
    textarea.focus({ preventScroll: true });
  } catch {
    textarea.focus();
  }
}

/** Scroll the Copilot message log so the newest messages are in view. */
export function scrollChatLogToBottom(container: HTMLDivElement | null): void {
  if (!container) return;
  container.scrollTop = container.scrollHeight;
}

/** Run after paint — content height often settles on the next frame(s). */
export function scrollChatLogToBottomAfterLayout(
  getContainer: () => HTMLDivElement | null,
): void {
  scrollChatLogToBottom(getContainer());
  requestAnimationFrame(() => {
    scrollChatLogToBottom(getContainer());
    requestAnimationFrame(() => scrollChatLogToBottom(getContainer()));
  });
}

/**
 * Find a rendered chat message by its index. Uses `data-element` because Carbon
 * `Box` only forwards `data-element` / `data-role`, not arbitrary data attributes.
 */
export function findChatMessageElement(
  container: HTMLElement,
  messageIndex: number,
): HTMLElement | null {
  if (messageIndex < 0) return null;
  return container.querySelector<HTMLElement>(`[data-element="copilot-message-${messageIndex}"]`);
}

/** Position the newest message at the top of the visible chat area. */
export function scrollChatLogToMessageTopAfterLayout(
  getContainer: () => HTMLDivElement | null,
  messageIndex: number,
  padding = 16,
): void {
  const scrollToMessage = () => {
    const container = getContainer();
    if (!container) return;
    const outgoingMessages = container.querySelectorAll<HTMLElement>(
      ".sage-copilot-message--outgoing",
    );
    const message =
      findChatMessageElement(container, messageIndex) ??
      outgoingMessages[outgoingMessages.length - 1];
    if (!message) return;
    // Scroll only the chat log. scrollIntoView would also scroll the shell's
    // overflow:hidden ancestors, lifting the page and Copilot off the bottom.
    const offset = message.getBoundingClientRect().top - container.getBoundingClientRect().top;
    container.scrollTop = Math.max(0, container.scrollTop + offset - padding);
  };

  scrollToMessage();
  requestAnimationFrame(() => {
    scrollToMessage();
    requestAnimationFrame(scrollToMessage);
  });
}
