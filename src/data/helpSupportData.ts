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
