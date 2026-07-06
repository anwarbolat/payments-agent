export const CANVAS_ROLES = [
  {
    role: "View",
    job: "Understand the answer",
    example: "Invoice SI-2847 with line items and totals",
  },
  {
    role: "Focus",
    job: "Anchor the conversation on one entity",
    example: "Open canvas → chat actions refer to “this invoice”",
  },
  {
    role: "Select",
    job: "Disambiguate in dense data",
    example: "Tick 3 overdue rows → chat offers “Chase selected”",
  },
] as const;

export const BRIEF_ALIGNMENT = [
  { intent: "Act without leaving Copilot", delivery: "Actions complete in the thread" },
  { intent: "Actions scoped to entity", delivery: "Focused canvas entity binds chat suggestions" },
  { intent: "Actions reflect status", delivery: "Chat buttons enabled/disabled from entity state" },
  { intent: "Understand before executing", delivery: "Confirm + preview in chat, data visible on canvas" },
  { intent: "Bulk actions on tables", delivery: "Row selection on canvas → bulk action offered in chat" },
  { intent: "Lightweight, not full product UI", delivery: "Canvas stays read-only; no form creep" },
] as const;

export const UX_PRINCIPLES = [
  {
    title: "One mental model beats two",
    body:
      "When actions live on both chat and canvas, users ask which control is “real”, whether to click twice, or why the canvas changed without a conversational outcome. Chat-driven actions give you one loop: Copilot explains → suggests next steps → you choose → outcome is narrated in the thread. The canvas shows what is being discussed; it does not compete with it.",
  },
  {
    title: "Conversation is where trust is built",
    body:
      "High-stakes actions need intent (“Send SI-2847 to finance@cannycakes.co.uk”), confirmation (“Ready to send?”), and outcome (“Sent. They’ll receive it shortly.”). Chat supports that arc naturally. For accountants and bookkeepers, auditability lives in the thread.",
  },
  {
    title: "Canvas is strongest when it stays honest",
    body:
      "Canvas UI Phase 1 worked because it made data legible without pretending to be the product. Row-level execution buttons push toward trimmed-down product screens or inconsistent quick-action layers. Keeping canvas view-first preserves clarity: here I understand; in chat I decide.",
  },
  {
    title: "Selection and focus solve “which one?” without canvas execution",
    body:
      "The strongest case for canvas involvement is pointing, not buttons. Selection and focus give precision without duplicating execution. The user marks what; chat handles whether, how, and done.",
  },
  {
    title: "Fewer surfaces = fewer failure modes",
    body:
      "Canvas actions multiply permission edge cases, status mismatches, inconsistent confirmations, and action overload. Centralising execution in chat enforces one confirmation pattern, one disabled-state language, and one outcome format across products.",
  },
  {
    title: "Accessibility and keyboard flow stay coherent",
    body:
      "Suggested actions stay in a linear conversation. Screen reader users get action, context, and result in sequence. Keyboard users are not tabbing between chat and a parallel action region on the canvas.",
  },
] as const;

export const INTERACTION_STEPS = [
  "User asks Copilot",
  "Assistant explains in chat",
  "Canvas opens as grounded view",
  "User selects / focuses entity (optional)",
  "Chat shows contextual next actions",
  "User confirms in chat",
  "Outcome narrated + canvas refreshes",
] as const;

export const DESIGN_PRINCIPLES = [
  "Chat proposes and executes — all product actions start and finish in conversation",
  "Canvas shows and selects — view, focus, multi-select; no duplicate action bars",
  "Actions reference visible context — labels name the entity (“Email SI-2847”, not “Email invoice”)",
  "Confirm in chat by risk — low risk: one tap; higher risk: explicit confirm step",
  "Canvas updates are effects, not inputs — refresh after action; don’t hide outcomes off-thread",
] as const;

export const INVOICE_FLOW_STEPS = [
  "Chat: “I’ve created SI-2847…” + Email invoice / Apply discount",
  "Canvas: full invoice document (grounding)",
  "User clicks Apply discount in chat → Quick Pick in chat → canvas totals update",
  "Chat: discount confirmation + Email invoice as next step",
  "User clicks Email invoice → Copilot confirms email on file (finance@cannycakes.co.uk)",
  "User confirms recipient → drafted email preview with Edit and Send",
  "User sends email → outcome narrated in chat",
  "User asks for outstanding invoices for this customer → canvas table (Canny Cakes Ltd)",
] as const;

export const NEXT_REFINEMENTS = [
  "Action labels include entity ID and state (“Email SI-2847 to finance@cannycakes.co.uk”)",
  "Hide Email invoice when sentStatus === Sent",
  "“Use a different email” path in the email-invoice confirmation step",
  "For overdue table: row selection on canvas → chat offers “Chase 3 selected invoices”",
] as const;
