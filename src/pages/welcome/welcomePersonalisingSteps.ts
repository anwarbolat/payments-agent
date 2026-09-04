export const WELCOME_PERSONALISING_STEPS = [
  "Configuring Sage for you",
  "Customising your navigation",
  "Putting together your personalised set-up plan",
] as const;

/** Pause after welcome setup before the personalising overlay appears. */
export const WELCOME_PERSONALISING_START_DELAY_MS = 900;

export const WELCOME_PERSONALISING_STEP_MS = 1_700;
export const WELCOME_PERSONALISING_FINAL_PAUSE_MS = 700;
export const WELCOME_PERSONALISING_EXIT_MS = 760;

/** Total duration of the post-loader shell + plan reveal (delay + animation). */
export const WELCOME_POST_PERSONALISATION_REVEAL_MS = 1_520;
