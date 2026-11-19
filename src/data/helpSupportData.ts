// MOCK DATA — replace with real API responses

export const ACCOUNT_DETAILS_HELP = {
  overview: "Here's how to update your account details or profile:",
  sections: [
    {
      title: "Profile Updates:",
      steps: [
        "Go to the profile dropdown menu",
        'Select "Manage account"',
        'Choose "Manage profile settings"',
        'Click "Continue to sign in" to access your Sage account management area',
      ],
    },
    {
      title: "Updating Email Address:",
      steps: [
        "Log in to your Sage account management area",
        'Select "Email address"',
        "Enter and confirm your new email address",
        'Click "Continue" to receive a verification code',
        "Enter the verification code received at your new email address",
        "Log in again with your new email address and password",
      ],
    },
    {
      title: "Other Account Changes:",
      points: [
        "To update billing name or address, contact Sage support through my.sage.co.uk/public/help",
        "To manage payment details, go to your business name in the navigation bar > Manage business > Payment details > Manage payment details",
        "To edit bank account details in Sage Sole Trader, go to Banking > Actions > Edit account details",
      ],
    },
    {
      title: "Verification:",
      points: [
        "For email changes, you'll receive a verification code at your new email address",
        "For other changes, ensure details are updated correctly in the respective sections",
      ],
    },
  ],
  articles: [
    ["Manage account overview", "About the Manage account area in Sage Account..."],
    ["Edit bank account details", "Edit your bank account details in Sage Sole Trader..."],
    ["Change your email address", "How to update your email address in Sage Accou..."],
    ["Change your billing name or address with Sage", "When and how to update your billing address wit..."],
  ],
} as const;

export const ACCOUNT_DETAILS_COPILOT_SOURCES = [
  { title: "Manage account overview", domain: "gb-kb.sage.com", url: "https://gb-kb.sage.com/manage-account-overview" },
  { title: "Change your email address", domain: "gb-kb.sage.com", url: "https://gb-kb.sage.com/change-email-address" },
  { title: "Change your billing name with Sage", domain: "gb-kb.sage.com", url: "https://gb-kb.sage.com/change-billing-name" },
  { title: "Manage your Sage payment details", domain: "gb-kb.sage.com", url: "https://gb-kb.sage.com/manage-payment-details" },
  { title: "Edit bank account details", domain: "gb-kb.sage.com", url: "https://gb-kb.sage.com/edit-bank-account-details" },
] as const;

export const MANAGE_ACCOUNT_OVERVIEW_HELP_ARTICLE_URL = ACCOUNT_DETAILS_COPILOT_SOURCES[0].url;

export function isAccountDetailsHelpPrompt(prompt: string): boolean {
  const normalized = prompt.toLowerCase();
  return normalized.includes("update my account details") || normalized.includes("update account details");
}

export const REVIEW_DRAFT_TRANSACTIONS_HELP = {
  title: "Here's how to review and categorise draft transactions:",
  steps: [
    "Open Draft transactions",
    "Review each transaction carefully",
    "Select the appropriate category from the dropdown list\nCommon categories include:\n• Turnover (income) for client payments\n• General purchases for supplies/materials\n• Non-business money out for personal purchases\n• Non-business money in for personal transfers",
    "If unsure, leave in Draft and review later",
    "For mixed business/personal transactions, consider splitting",
    "Attach receipts/invoices if available",
    "Click Save as Completed when categorisation is confirmed",
  ],
  sections: [
    {
      title: "Mobile App Alternative:",
      steps: [
        "Open Transactions tab",
        "Tap Swipe to categorise",
        "Review each transaction card",
        "Tap to choose category",
        "Swipe right (or tap Complete) to save",
        "Swipe left to skip and return later",
      ],
    },
    {
      title: "Best Practice:",
      points: [
        "Review draft transactions regularly (5–10 minutes, 2–3 times weekly)",
        "Ensure accurate categorisation for HMRC reporting",
        "You can change categories later if needed",
      ],
    },
  ],
} as const;

export const REVIEW_DRAFT_TRANSACTIONS_COPILOT_SOURCES = [
  {
    title: "Review draft transactions",
    domain: "gb-kb.sage.com",
    url: "https://gb-kb.sage.com/review-draft-transactions",
  },
  {
    title: "Add expenses",
    domain: "gb-kb.sage.com",
    url: "https://gb-kb.sage.com/add-expenses",
  },
] as const;

export const REVIEW_DRAFT_TRANSACTIONS_HELP_ARTICLE_URL =
  REVIEW_DRAFT_TRANSACTIONS_COPILOT_SOURCES[0].url;

export function isReviewDraftTransactionsHelpPrompt(prompt: string): boolean {
  return prompt.toLowerCase().includes("review a transaction");
}
