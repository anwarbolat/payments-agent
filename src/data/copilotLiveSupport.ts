// MOCK DATA — replace with real support-routing responses.

export const LIVE_SUPPORT_OFFER = "Would you like to chat with a live support analyst or call us?";
export const LIVE_SUPPORT_REQUEST = "i want to speak to a human";
export const LIVE_SUPPORT_SPEAK_TO_HUMAN_REQUEST = "speak to a human";
export const LIVE_SUPPORT_SPEAK_WITH_HUMAN_REQUEST = "speak with a human";
export const LIVE_SUPPORT_START_CHAT_REQUEST = "Start a live chat";
export const LIVE_SUPPORT_CALLBACK_REQUEST = "Request a call back";
export const LIVE_SUPPORT_CHAT_EXPERT_REQUEST = "Chat to an expert";
export const LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST = "Request a callback instead";
export const LIVE_SUPPORT_CALL_HELP_RESPONSE =
  "I'm here to help. What do you need assistance with? If I can't solve it, I'll pass the details to an expert to save you time.\n\nIf you'd like support from a Sage expert, you can either chat to us or request a callback.";
export const LIVE_SUPPORT_CALLBACK_YES = "Yes";
export const LIVE_SUPPORT_CALLBACK_NO = "No";
export const LIVE_SUPPORT_CALLBACK_CANCEL = "Cancel callback";
export const LIVE_SUPPORT_CALLBACK_OFFER =
  "Our agents are available to assist you. Would you like me to put in a request for the next available agent to call you back?";
export const LIVE_SUPPORT_CALLBACK_NAME_PROMPT =
  "Before I put the request in, I'll need to verify some information from you.\n\nWhat is your name?";
export const LIVE_SUPPORT_CALLBACK_DETAILS_PROMPT =
  "Please ensure the information below is accurate:\n\n• Phone number: +44 7700 900000\n\n• Extension: N/A\n\nIs this information correct?";
export const LIVE_SUPPORT_CALLBACK_CONFIRMED =
  "Thanks — your callback request has been submitted. The next available agent will call you on +44 7700 900000.";
export const LIVE_SUPPORT_CALLBACK_DECLINED =
  "No problem. I haven't submitted a callback request.";

export function isLiveSupportRequest(message: string) {
  const normalized = message.toLocaleLowerCase();
  return (
    normalized.includes(LIVE_SUPPORT_REQUEST) ||
    normalized.includes(LIVE_SUPPORT_SPEAK_TO_HUMAN_REQUEST) ||
    normalized.includes(LIVE_SUPPORT_SPEAK_WITH_HUMAN_REQUEST)
  );
}

export function isCallHelpRequest(message: string) {
  const normalized = message.toLocaleLowerCase();
  return normalized.includes("can you call me") || normalized.includes("call back");
}
