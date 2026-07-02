// MOCK DATA — replace with real API responses
// Single source for Quick Pick UI page (`ExamplePage1`) and Copilot sidebar quick-pick demos.

import type { ChoiceOption, ThreadedChoiceQuestion } from "../components/ChoicePicker";

/** Single-pick demo (also used in Copilot chat when scenario is `single-pick`). */
export const quickPickSinglePrompt =
  "Which reporting period should these figures apply to?";

export const quickPickSingleOptions: ChoiceOption[] = [
  { id: "period-this", label: "This reporting period" },
  { id: "period-last", label: "Previous period" },
  { id: "period-ytd", label: "Year to date" },
  { id: "something-else", label: "Something else" },
];

/** Multi-pick demo (`multi-pick`). */
export const quickPickMultiPrompt = "Which payroll runs should I include in this report?";

export const quickPickMultiOptions: ChoiceOption[] = [
  { id: "weekly", label: "Weekly" },
  { id: "fortnightly", label: "Fortnightly" },
  { id: "four-weekly", label: "Four weekly" },
  { id: "monthly", label: "Monthly" },
];

/** Ranked pick demo (`ranked-pick`). */
export const quickPickRankPrompt = "Rank these by importance to your business";

export const quickPickRankOptions: ChoiceOption[] = [
  { id: "cashflow", label: "Cash flow" },
  { id: "payroll", label: "Payroll accuracy" },
  { id: "tax", label: "Tax compliance" },
  { id: "headcount", label: "Headcount growth" },
];

/** Threaded pick demo (`threaded-pick`). */
export const quickPickThreadedQuestions: ThreadedChoiceQuestion[] = [
  {
    id: "threaded-period",
    prompt: "Which VAT period should I run this for?",
    options: [
      { id: "q1-current", label: "Current quarter" },
      { id: "q1-previous", label: "Previous quarter" },
      { id: "q1-year", label: "Full year to date" },
      { id: "q1-something-else", label: "Something else" },
    ],
  },
  {
    id: "threaded-scheme",
    prompt: "Which VAT scheme should I apply?",
    options: [
      { id: "q2-standard", label: "Standard accounting" },
      { id: "q2-flat-rate", label: "Flat Rate Scheme" },
      { id: "q2-cash", label: "Cash accounting" },
      { id: "q2-something-else", label: "Something else" },
    ],
  },
  {
    id: "threaded-exceptions",
    prompt: "Should I include adjustments and exceptions?",
    options: [
      { id: "q3-include", label: "Yes, include all adjustments" },
      { id: "q3-review", label: "Review each exception first" },
      { id: "q3-skip", label: "No, use standard transactions only" },
      { id: "q3-something-else", label: "Something else" },
    ],
  },
];
