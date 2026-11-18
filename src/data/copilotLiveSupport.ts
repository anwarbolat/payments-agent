// MOCK DATA — replace with real support-routing responses.

export const LIVE_SUPPORT_OFFER = "Would you like to chat with a live support analyst or call us?";
export const LIVE_SUPPORT_REQUEST = "i want to speak to a human";
export const LIVE_SUPPORT_SPEAK_TO_HUMAN_REQUEST = "speak to a human";
export const LIVE_SUPPORT_SPEAK_WITH_HUMAN_REQUEST = "speak with a human";
export const LIVE_SUPPORT_START_CHAT_REQUEST = "Start a live chat";
export const LIVE_SUPPORT_CALLBACK_REQUEST = "Request a call back";

export function isLiveSupportRequest(message: string) {
  const normalized = message.toLocaleLowerCase();
  return (
    normalized.includes(LIVE_SUPPORT_REQUEST) ||
    normalized.includes(LIVE_SUPPORT_SPEAK_TO_HUMAN_REQUEST) ||
    normalized.includes(LIVE_SUPPORT_SPEAK_WITH_HUMAN_REQUEST)
  );
}
