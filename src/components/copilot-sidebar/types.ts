export type CopilotVariant = "v1" | "v2" | "v3" | "v4" | "v5" | "v6" | "v7" | "v8" | "v9";

/** Seeded chat state when opening Copilot from a Quick Pick demo page. */
export type CopilotChatScenario = {
  id: string;
  title: string;
  intro: string;
  starterQuestion: string;
  /** PROTOTYPE: sends starterQuestion when the chat sidebar opens */
  autoSend?: boolean;
  /** PROTOTYPE: selects a purpose-built response flow for an auto-sent prompt. */
  responsePreset?: "welcome-company-confirmation";
  /** PROTOTYPE: opens chat with existing messages and canvas — skips empty state */
  seededState?: CopilotChatSeededState;
};

/** Inline quick pick shown in chat after a workflow step (e.g. invoice discount). */
export type CopilotQuickPickConfig = {
  id: string;
  prompt?: string;
  options?: import("../ChoicePicker").ChoiceOption[];
};

export type CopilotWorkflowId =
  | "outstanding-invoices-last-month"
  | "create-invoice-guided"
  | "create-invoice-canny-cakes"
  | "review-vat-return"
  | "outstanding-vat-actions"
  | "vat-scheme-comparison"
  | "morning-admin-workflow"
  | "bank-transactions-review"
  | "daily-health-brief"
  | "paying-suppliers"
  | "vat-registration-threshold"
  | "belmont-quote-follow-up"
  | "draft-invoice-si-2851"
  | "chase-overdue-invoices"
  | "profit-trend-6-months";

export type ActiveWorkflowState = {
  workflowId: CopilotWorkflowId;
  /** Index of the last completed workflow step */
  stepIndex: number;
  /** Overdue chase — invoice IDs selected on the canvas; omit to chase all listed */
  chaseInvoiceIds?: readonly string[];
  /** Overdue chase — index into the filtered customer list for personalised emails */
  personalisedChaseIndex?: number;
};

export type CopilotWorkflowStep = {
  id: string;
  opensCanvas?: boolean;
  /** Opens a single-pick overlay after the assistant reply is shown */
  opensQuickPick?: CopilotQuickPickConfig;
  /** When set, the user's message must match before this step runs */
  matchUserMessage?: (text: string) => boolean;
  /** Omit when the step only opens a quick pick — no assistant bubble needed */
  buildAssistantMessage?: (
    userText: string,
    workflowState?: ActiveWorkflowState,
  ) => Omit<CopilotMessage, "role">;
  /** Override default step-index progression (e.g. personalised chase loops) */
  resolveNextWorkflowState?: (
    activeWorkflow: ActiveWorkflowState,
    userText: string,
    stepIndex: number,
  ) => ActiveWorkflowState;
  /** Switch active workflow after this step (e.g. daily brief → bank review) */
  handoffWorkflowState?: ActiveWorkflowState;
};

export type CopilotWorkflowDefinition = {
  id: CopilotWorkflowId;
  label: string;
  matchUserMessage: (text: string) => boolean;
  steps: CopilotWorkflowStep[];
};

export type ProfitChartSeries = { id: string; data: { x: string; y: number }[] }[];

export type InvoiceRow = {
  id: string;
  date: string;
  customer: string;
  total: string;
  outstanding: string;
  issued: string;
  status: string;
  /** Days past due date; omit when not overdue */
  daysOverdue?: number;
};

export type InvoiceLineItem = {
  description: string;
  quantity: number;
  unitPrice: string;
  amount: string;
  vatRate: string;
  vatAmount: string;
};

export type InvoiceDocument = {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: string;
  sentStatus?: string;
  /** Defaults to invoice — quote, receipt, and credit-note reuse the same canvas */
  documentType?: "invoice" | "quote" | "credit-note" | "receipt";
  from: {
    name: string;
    addressLines: string[];
    email?: string;
  };
  billTo: {
    name: string;
    addressLines: string[];
    email?: string;
  };
  deliverTo?: {
    name: string;
    addressLines: string[];
    email?: string;
  };
  lineItems: InvoiceLineItem[];
  subtotal: string;
  deliveryFee?: string;
  vatRate: string;
  vatAmount: string;
  discountLabel?: string;
  /** Formatted negative amount, e.g. "-£52.31" */
  discountAmount?: string;
  total: string;
  /** Outstanding balance when it differs from the original document total. */
  amountDue?: string;
  notes?: string;
  /** Override the payment-terms fact row (quotes use validity) */
  paymentTermsLabel?: string;
  /** Override the payment-method row */
  paymentMethodLabel?: string;
};

import type { BankReviewCanvasData } from "../../data/bankReviewWorkflowData";
import type { BusinessHealthDocument } from "../../data/businessHealthData";
import type { VatReturnDocument } from "../../data/vatReturnData";
import type {
  OutstandingVatActionsDocument,
  VatTreatmentOption,
} from "../../data/outstandingVatActionsData";
import type { VatSchemeComparisonDocument } from "../../data/vatSchemeData";
import type { NewCustomerDraft } from "../../data/newCustomerFormData";
import type { NewInvoiceDraft } from "../../data/newInvoiceFormData";
import type { InvoiceEmailDraft } from "./invoiceEmailDraft";
import type {
  CompaniesHouseCompanyProfile,
  CompanyVerificationSource,
  SuggestedBusinessBankAccount,
} from "../../data/companiesHouseData";
import type { ProfitTrendPayload } from "../../data/profitTrendMockData";

/** Attribution for multi-person threads (e.g. Rose / Priya on a VAT review) */
export type CopilotMessageSpeaker = {
  id: string;
  name: string;
  role?: string;
  src?: string;
  initials?: string;
};

export type CopilotMessage = {
  role: "user" | "assistant" | "participant";
  content: string;
  /** Inline unpaid-invoice and reminder journey inside the existing chat. */
  paymentReminderReview?: boolean;
  paymentReminderResult?: boolean;
  /** Indicates that the message is being revealed progressively. */
  streaming?: boolean;
  /**
   * Display-only: words revealed so far for structured replies (e.g. profit
   * trend) whose copy lives in the renderer rather than `content`.
   */
  streamedWordCount?: number;
  /** Structured Help and Support summary rendered with hierarchy in the chat. */
  helpSummary?: {
    title: string;
    introduction: string;
    steps: string[];
    note?: string;
    sections?: { title: string; steps?: string[]; points?: string[] }[];
  };
  helpSource?: {
    title: string;
    url: string;
    domain: string;
  };
  helpSources?: { title: string; url: string; domain: string }[];
  /** When set, chat shows a named speaker (portrait + name) instead of a plain bubble */
  speaker?: CopilotMessageSpeaker;
  /** Timestamp separator shown when a human support session joins this chat. */
  supportHandoffTimestamp?: string;
  attachmentNames?: string[];
  /** Composer context cards carried into the thread above the user turn. */
  referenceAttachments?: {
    label: string;
    subtitle?: string;
    path?: string;
    /** When the card came from a page transaction pill. */
    transactionId?: string;
  }[];
  cardTitle?: string;
  cardTimestamp?: string;
  canvasTitle?: string;
  /** In-chat navigation shortcut pod — click navigates the product shell */
  navigationLink?: {
    title: string;
    path: string;
  };
  /** Customer draft prepared by Copilot for the New customer form */
  customerDraft?: NewCustomerDraft;
  /** Invoice draft prepared by Copilot for the New invoice form */
  invoiceDraft?: NewInvoiceDraft;
  invoices?: InvoiceRow[];
  totalRecords?: number;
  profitChartData?: ProfitChartSeries;
  /** Inline 6-month profit trend answer (summary + chart + insight). */
  profitTrend?: ProfitTrendPayload;
  invoiceDocument?: InvoiceDocument;
  /** Personalised invoice template preview shown on the Copilot canvas (welcome onboarding). */
  invoiceTemplatePreview?: boolean;
  /** UK VAT return (nine boxes) shown on the canvas */
  vatReturn?: VatReturnDocument;
  /** VAT actions requiring a decision before the return can be submitted. */
  outstandingVatActions?: OutstandingVatActionsDocument;
  /** Copilot's suggested VAT treatment for an outstanding payment. */
  suggestedVatTreatment?: VatTreatmentOption;
  /** Comparison shown after the outstanding VAT actions are complete. */
  schemeComparison?: VatSchemeComparisonDocument;
  /** Daily business dashboard shown on the canvas */
  businessHealth?: BusinessHealthDocument;
  /** Bank transaction under review — focus card, transaction table, invoice matching */
  bankReview?: BankReviewCanvasData;
  workflowId?: CopilotWorkflowId;
  workflowStepId?: string;
  /** Pre-built email draft for the email-invoice-draft step (e.g. payment reminders) */
  emailDraft?: InvoiceEmailDraft;
  /** Read-only Companies House record shown inline in the conversation. */
  companiesHouseProfile?: CompaniesHouseCompanyProfile;
  /** Suggested business bank account to connect during onboarding. */
  suggestedBankConnection?: SuggestedBusinessBankAccount;
  /** External providers shown under an inline record (e.g. Companies House, Experian). */
  messageSources?: CompanyVerificationSource[];
  /** Rose-side confirmation after Ask Priya — shows the awaiting-accountant tile. */
  showAwaitingAccountantTile?: boolean;
};

/** Optional payload when sending from inline chat actions (e.g. edited email draft) */
export type CopilotSendOptions = {
  emailDraft?: InvoiceEmailDraft;
  /** Omit the user bubble — used when a chip action should not appear as Rose typing. */
  skipUserMessage?: boolean;
  /** Post the turn as a named participant (e.g. Priya replying on Accountant Home). */
  asParticipant?: CopilotMessageSpeaker;
};

/** Pre-built chat thread when resuming a workflow from Agent Hub or similar entry points */
export type CopilotChatSeededState = {
  messages: CopilotMessage[];
  activeWorkflow?: ActiveWorkflowState | null;
  /** Message index to open on the canvas when the sidebar loads */
  canvasMessageIndex?: number;
};

export type OpenCanvasIndex = number | "getting-started" | null;

export type CopilotComposerPill = {
  id: string;
  label: string;
  /** Optional secondary line for attachment-style cards (e.g. "Task", "PDF") */
  subtitle?: string;
  /** Optional Tabler icon for attachment-style cards (feed v4 action/workflow context) */
  icon?: import("@tabler/icons-react").Icon;
};

export type CopilotChatComposerProps = {
  question: string;
  setQuestion: (value: string) => void;
  onSend: () => void;
  isWaitingForResponse: boolean;
  /** Shared visual configuration used by the homepage feed composer. */
  variant?: "default" | "feed-v3";
  isCanvasLoading?: boolean;
  textareaId: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  /** Landing screen: split layout (field above, actions below) even before text wraps */
  defaultMultilineLayout?: boolean;
  /** Multiline only — keep mic/send on the same row as the field (no bottom action bar) */
  multilineActionsPlacement?: "footer" | "inline";
  /** Agent Hub and other full-width contexts use a taller default field */
  composerSize?: "default" | "large";
  /** Override empty multiline field height (px); defaults from composer size when omitted */
  textareaMinHeightPx?: number;
  placeholder?: string;
  /** Shows an attachment picker in the composer action row. */
  showFileUpload?: boolean;
  /** Show the Sage Copilot mark in place of the file upload control (floating entry). */
  showCopilotIcon?: boolean;
  /** Mic control in the end-actions row. Defaults on; turn off for compact entry points. */
  showVoiceInput?: boolean;
  /** Where the file control sits when actions are inline with the field */
  fileUploadPlacement?: "start" | "end";
  /** PROTOTYPE: receives the locally selected file; replace with upload API handling. */
  onFileSelect?: (file: File) => void;
  /** Invoice (or other) context pills shown in the composer drawer above the input */
  composerPills?: CopilotComposerPill[];
  onRemoveComposerPill?: (pillId: string) => void;
  /** Drawer summary label (singular). Defaults to "Invoice" → "Invoices" when pluralised. */
  composerPillsLabel?: string;
  /**
   * Where context items render.
   * `drawer` = collapsible strip above the shell (invoice chat).
   * `inline` = Carbon pills inside the ask field (feed v3).
   * `cards` = attachment-style cards inside the composer (feed v4).
   */
  composerPillsPlacement?: "drawer" | "inline" | "cards";
  /**
   * Keep the composer shell at 116px while a context card is attached.
   * Empty composers stay single-line and only grow when text is typed.
   */
  preserveContextCardHeight?: boolean;
  /** Keep send as an enabled primary control when the field is empty (Enter still requires text). */
  sendAlwaysEnabled?: boolean;
  /** Hide the chat-style send control when an enclosing form owns submission. */
  showSendAction?: boolean;
  /** Submit on unmodified Enter; disable for form-style multiline input. */
  submitOnEnter?: boolean;
  /** Increment to focus the field and place the caret at the end (after the value has updated). */
  focusAtEndRequest?: number;
  /**
   * Optional control after send that opens the docked Copilot sidebar.
   * Tab order: field → send → open sidebar.
   */
  onOpenSidebar?: () => void;
};

export type CopilotSidebarsProps = {
  variant?: CopilotVariant;
};
