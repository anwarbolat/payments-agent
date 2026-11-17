// MOCK DATA — replace with real API responses

export const COPILOT_START_AI_PROMPTS = [
  "Find duplicate transactions",
  "Categorise transactions",
] as const;

export const COPILOT_START_SUPPORT_PROMPTS = [
  "How do I update my account details?",
  "How do I view activity on my account?",
] as const;

/** Help-entry suggestions — deliberately separate from the shorter Copilot start set. */
export const COPILOT_HELP_START_PROMPTS = [
  "How do I update my account details?",
  "How do I view activity on my account?",
  "How do I manage my subscriptions?",
  "How do I update billing details?",
  "How do I add users?",
] as const;
