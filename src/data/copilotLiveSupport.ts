// MOCK DATA — replace with real support-routing responses.

export const LIVE_SUPPORT_OFFER = "Would you like to chat with a live support analyst or call us?";
export const LIVE_SUPPORT_REQUEST = "i want to speak to a human";
export const LIVE_SUPPORT_PHONE_DETAILS_REQUEST = "Show phone support details";

export function isLiveSupportRequest(message: string) {
  return message.toLocaleLowerCase().includes(LIVE_SUPPORT_REQUEST);
}
