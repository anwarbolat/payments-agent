
/** Composer textarea: auto-height up to this many lines, then scrolls */
export const MAX_TEXTAREA_LINES = 7;

/**
 * PROTOTYPE: side canvases (invoice preview, VAT, bank review, etc.) that open
 * to the right of chat. Off in this playground so Copilot stays chat-only;
 * set true when demonstrating full canvas flows.
 */
export const COPILOT_CANVAS_ENABLED = false;

/** Default two-line visual height (≈ line-height × 2; auto-resize grows for more content) */
export const COPILOT_COMPOSER_TEXTAREA_MIN_HEIGHT_PX = 42;

export const DEFAULT_COMPOSER_TEXTAREA_LINES = 2;

/** Figma: compact single-row composer height (default / focus, ≤2 lines) */
export const COMPOSER_COMPACT_HEIGHT_PX = 48;

/** Multiline top section max height (~7 lines at 21px leading + padding) */
export const COMPOSER_MULTILINE_SECTION_MAX_PX = 163;

/** Agent Hub: taller default composer on homepage (≈20% below the original large size) */
export const AGENT_HUB_COMPOSER_TEXTAREA_LINES = 3;
export const AGENT_HUB_COMPOSER_TEXTAREA_MIN_HEIGHT_PX = 67;
export const AGENT_HUB_COMPOSER_MULTILINE_SECTION_MAX_PX = 176;

/** Figma Fusion DS: chat column width when canvas is open (node 26432:66443) */
export const CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX = 480;

/** Min/max chat column width while dragging the canvas split */
export const CHAT_COLUMN_WIDTH_CANVAS_OPEN_MIN_PX = 320;
export const CHAT_COLUMN_WIDTH_CANVAS_OPEN_MAX_PX = 720;

/** Keep at least this much room for the open canvas while resizing */
export const CANVAS_SPLIT_MIN_PX = 360;

export const SPEECH_RECOGNITION_UNSUPPORTED_TOOLTIP =
  "Speech recognition isn’t available in this browser. Try Chrome or Edge on desktop, or ensure you’re on a secure (HTTPS) page. Voice input requires browser support for the Web Speech API.";

export const LOADING_PHASE_LABELS = [
  "Analysing request...",
  "Fetching data...",
  "Preparing response..",
];

/** Single wait copy for Open / Go to navigation prompts (no analysing → preparing cycle). */
export const LOADING_NAVIGATE_LABEL = "Taking you there...";

export type CopilotLoadingKind = "reply" | "navigate" | "support";

export const GETTING_STARTED_CANVAS_TITLE = "Sage Copilot is your AI finance agent";

export const COPILOT_TEXTAREA_ID = "copilot-question-textarea";

export const AGENT_HUB_COMPOSER_TEXTAREA_ID = "agent-hub-task-input";

/** Follow-up actions shown after the create-invoice workflow response */
export const EMAIL_INVOICE_FOLLOW_UP_LABEL = "Email invoice";
export const APPLY_DISCOUNT_FOLLOW_UP_LABEL = "Apply discount";

/** Canny Cakes billing email — used in the email-invoice confirmation step */
export const CANNY_CAKES_EMAIL = "finance@cannycakes.co.uk";
export const USE_CANNY_CAKES_EMAIL_LABEL = `Use ${CANNY_CAKES_EMAIL}`;

/** Shown after Copilot asks whether to use the email on file */
export const EMAIL_INVOICE_CONFIRM_ACTIONS = [USE_CANNY_CAKES_EMAIL_LABEL] as const;

/** Send action on the drafted invoice email preview */
export const SEND_INVOICE_EMAIL_LABEL = "Send email";

/** Pill-only send when SI-2612 and SI-2491 are selected on the outstanding invoices canvas */
export const SEND_INVOICE_REMINDERS_LABEL = "Send a reminder for these 2 invoices";

export const REMINDER_INVOICE_IDS = ["SI-2612", "SI-2491"] as const;

export const INVOICE_FOLLOW_UP_ACTIONS = [
  EMAIL_INVOICE_FOLLOW_UP_LABEL,
  APPLY_DISCOUNT_FOLLOW_UP_LABEL,
] as const;

/** Shown on the assistant reply after a discount is applied */
export const POST_DISCOUNT_FOLLOW_UP_ACTIONS = [EMAIL_INVOICE_FOLLOW_UP_LABEL] as const;

/** PROTOTYPE: VAT approval chip under Priya’s ask — not wired to a workflow yet */
export const APPROVE_VAT_SUBMISSION_LABEL = "Approve";

export const VAT_APPROVAL_FOLLOW_UP_ACTIONS = [APPROVE_VAT_SUBMISSION_LABEL] as const;

/** Paying suppliers — Anderton Fuels bank-detail fraud hold */
export const ANDERTON_FUELS_EMAIL = "accounts@andertonfuels.co.uk";
export const ANDERTON_FUELS_PHONE = "01274 556 210";
export const ANDERTON_FUELS_HOLD_TITLE =
  "Anderton Fuels payment held verify bank details";
export const ANDERTON_FUELS_HOLD_MESSAGE = [
  "Anderton Fuels emailed new bank details yesterday morning. A classic impersonation pattern and Confirmation of Payee doesn't match the new account name so their payment has been held.",
  "",
  `On file are ${ANDERTON_FUELS_EMAIL} and ${ANDERTON_FUELS_PHONE}. Use these to email or ring them to verify the change not the contact details in yesterday's email.`,
].join("\n");

export const SEND_SUPPLIER_EMAIL_LABEL = "Send email";
export const KEEP_SUPPLIER_PAYMENT_ON_HOLD_LABEL = "Keep payment on hold";
export const UNBLOCK_SUPPLIER_PAYMENT_LABEL = "Unblock payment";

export const PAYING_SUPPLIERS_FOLLOW_UP_ACTIONS = [
  SEND_SUPPLIER_EMAIL_LABEL,
  KEEP_SUPPLIER_PAYMENT_ON_HOLD_LABEL,
  UNBLOCK_SUPPLIER_PAYMENT_LABEL,
] as const;

/** Daily business brief — chase overdue invoices from the summary reply */
export const REVIEW_PENDING_TRANSACTIONS_LABEL = "Review pending transactions";
export const CHASE_OVERDUE_INVOICES_LABEL = "Chase overdue invoices";

/** Overdue chase workflow — canvas review and email drafting */
export const DRAFT_CHASE_EMAILS_LABEL = "Draft chase emails";
export const DRAFT_PAYMENT_REMINDER_TEMPLATE_LABEL = "Draft payment reminder template";
export const SAVE_PAYMENT_REMINDER_TEMPLATE_LABEL = "Save template";
export const CONTINUE_NEXT_CHASE_LABEL = "Review next reminder";

export const CHASE_PERSONALISED_FOLLOW_UP_ACTIONS: Record<string, readonly string[]> = {
  "chase-personalised-sent-pending": [CONTINUE_NEXT_CHASE_LABEL],
};
export const PAY_BILLS_LABEL = "Pay bills";
export const REVIEW_VAT_RETURN_LABEL = "Review VAT return";
/** Canvas / chat action after the VAT return is open for review */
export const SUBMIT_VAT_LABEL = "Submit VAT";

/** Focused VAT priority workflow actions. */
export const ASK_PRIYA_VAT_ACTION_LABEL = "Ask Priya";
export const CLOSE_AND_RETURN_TO_VAT_LABEL = "Close and return to VAT";
export const RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL =
  "Recommend income at 20% standard rate";
export const LOG_AS_NEW_INCOME_VAT_ACTION_LABEL = "Log as new income";
export const NOT_BUSINESS_RELATED_VAT_ACTION_LABEL = "It's not business related";
export const ASK_PRIYA_AWAITING_FOLLOW_UP_ACTIONS = [
  CLOSE_AND_RETURN_TO_VAT_LABEL,
] as const;
export const PRIYA_RECOMMEND_VAT_ACTION_FOLLOW_UP_ACTIONS = [
  RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL,
] as const;
export const APPLY_REVERSE_CHARGE_CHANGES_LABEL = "Apply changes";
export const ASK_ACCOUNTANT_REVERSE_CHARGE_LABEL = "Ask accountant";
export const OUTSTANDING_VAT_ACTIONS_FOLLOW_UP_ACTIONS = [
  ASK_PRIYA_VAT_ACTION_LABEL,
  LOG_AS_NEW_INCOME_VAT_ACTION_LABEL,
  NOT_BUSINESS_RELATED_VAT_ACTION_LABEL,
] as const;
export const PRIYA_REPLY_VAT_ACTION_FOLLOW_UP_ACTIONS = [
  LOG_AS_NEW_INCOME_VAT_ACTION_LABEL,
  NOT_BUSINESS_RELATED_VAT_ACTION_LABEL,
] as const;
export const REVERSE_CHARGE_VAT_ACTION_FOLLOW_UP_ACTIONS = [
  APPLY_REVERSE_CHARGE_CHANGES_LABEL,
  ASK_ACCOUNTANT_REVERSE_CHARGE_LABEL,
] as const;
export const ACCOUNTANT_REPLY_REVERSE_CHARGE_FOLLOW_UP_ACTIONS = [
  APPLY_REVERSE_CHARGE_CHANGES_LABEL,
] as const;

export const ACCEPT_RECOMMENDED_VAT_SCHEME_LABEL = "Accept recommended scheme";
export const ASK_ACCOUNTANT_VAT_SCHEME_LABEL = "Ask my accountant";
export const REVIEW_VAT_SCHEME_CHANGE_LABEL = "Review scheme change";
export const KEEP_CURRENT_SCHEME_AND_FLAG_LABEL =
  "Keep current scheme and flag next return";
export const VAT_SCHEME_COMPARISON_FOLLOW_UP_ACTIONS = [
  ACCEPT_RECOMMENDED_VAT_SCHEME_LABEL,
  ASK_ACCOUNTANT_VAT_SCHEME_LABEL,
] as const;

/** VAT registration threshold advisory (Business feed + seeded chat) */
export const VAT_REGISTRATION_THRESHOLD_TITLE =
  "VAT registration threshold on track for November";

export const VAT_REGISTRATION_THRESHOLD_MESSAGE = [
  "You're on trajectory to cross the £90,000 VAT registration threshold in November.",
  "",
  "Registering ahead of time avoids a scramble but it adds VAT to your prices for non-business customers so timing matters.",
  "",
  "Do you want me to prepare the registration and a pricing impact summary so you can choose the moment?",
].join("\n");

export const PREPARE_VAT_REGISTRATION_LABEL = "Prepare VAT registration";

export const VAT_REGISTRATION_THRESHOLD_FOLLOW_UP_ACTIONS = [
  PREPARE_VAT_REGISTRATION_LABEL,
] as const;

/** Belmont unanswered quote (Business feed + seeded chat + quote canvas) */
export const BELMONT_QUOTE_TITLE = "Belmont quote unanswered";

export const BELMONT_QUOTE_MESSAGE = [
  "Your £7,400 quote to Belmont has sat unanswered for ten days and quotes you win are usually accepted within five.",
  "",
  "Do you want me to follow up today or add a 5% sweetener valid until Friday (£370 of margin) to try to close it?",
].join("\n");

export const BELMONT_FOLLOW_UP_LABEL = "Follow-up";
export const BELMONT_APPLY_SWEETENER_LABEL = "Apply a sweetener";

export const BELMONT_QUOTE_FOLLOW_UP_ACTIONS = [
  BELMONT_FOLLOW_UP_LABEL,
  BELMONT_APPLY_SWEETENER_LABEL,
] as const;

/** Profit trend walkthrough — suggested chips under the inline chart answer */
export const PROFIT_TREND_WHY_LABEL = "Why did my profit increase?";
export const PROFIT_TREND_CUSTOMERS_LABEL =
  "Show me which customers contributed most";

export const PROFIT_TREND_FOLLOW_UP_ACTIONS = [PROFIT_TREND_WHY_LABEL] as const;

export const PROFIT_TREND_CUSTOMERS_FOLLOW_UP_ACTIONS = [
  PROFIT_TREND_CUSTOMERS_LABEL,
] as const;

export const DAILY_HEALTH_BRIEF_FOLLOW_UP_ACTIONS = [
  REVIEW_PENDING_TRANSACTIONS_LABEL,
  CHASE_OVERDUE_INVOICES_LABEL,
  PAY_BILLS_LABEL,
  REVIEW_VAT_RETURN_LABEL,
] as const;

/** Maps a completed brief follow-up assistant step to its chip label */
export const DAILY_HEALTH_BRIEF_FOLLOW_UP_STEP_LABELS: Record<string, string> = {
  "review-pending-transactions": REVIEW_PENDING_TRANSACTIONS_LABEL,
  "chase-overdue-invoices": CHASE_OVERDUE_INVOICES_LABEL,
  "pay-bills": PAY_BILLS_LABEL,
  "review-vat-return": REVIEW_VAT_RETURN_LABEL,
};

/** Assistant steps that can show remaining daily-brief action chips */
export const DAILY_HEALTH_BRIEF_ACTION_MESSAGE_STEPS = new Set([
  "show-health-brief",
  "chase-overdue-invoices",
  "pay-bills",
  "review-vat-return",
]);

/** Bank feed review — Copilot walks the user through the transactions it couldn't decide alone */
export const BANK_REVIEW_WORKFLOW_PROMPT =
  "Show me the bank transactions you processed automatically this month";

export const START_BANK_REVIEW_LABEL = "Start review";
export const POST_BANK_CATEGORY_SUGGESTION_LABEL = "Post";
export const CHOOSE_ANOTHER_BANK_CATEGORY_LABEL = "Choose another category";

/**
 * Follow-up chips per banking step. The opening summary relies on the canvas
 * preview card's Open button as its "view them" secondary action, so it only
 * offers the action that moves the review forward.
 */
export const BANK_REVIEW_FOLLOW_UP_ACTIONS: Record<string, readonly string[]> = {
  "bank-review-summary": [START_BANK_REVIEW_LABEL],
  "bank-review-match-difference": [
    "Create a transaction for the difference",
  ],
  "bank-review-match-over": [
    "Create a transaction for the difference",
  ],
  ...Object.fromEntries(
    ["bar-1", "bar-2", "star-1", "amex-1", "bar-3", "bar-4", "bar-9"].map(
      (transactionId) => [
        `bank-review-pending-${transactionId}`,
        [POST_BANK_CATEGORY_SUGGESTION_LABEL, CHOOSE_ANOTHER_BANK_CATEGORY_LABEL],
      ],
    ),
  ),
};
