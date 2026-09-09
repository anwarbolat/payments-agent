// MOCK DATA — replace with a live Companies House API response.

export type CompaniesHouseCompanyProfile = {
  name: string;
  number: string;
  status: string;
  registeredOffice: string;
  type: string;
  incorporated: string;
  officers: Array<{
    name: string;
    appointed: string;
  }>;
  source: {
    label: string;
    url: string;
  };
};

export const ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE: CompaniesHouseCompanyProfile = {
  name: "Rose & Rye Bakery Ltd",
  number: "12345678",
  status: "Active",
  registeredOffice: "27 Fossgate, York, YO1 9TA, England",
  type: "Private limited company",
  incorporated: "14 March 2019",
  officers: [
    { name: "Rose Hudson", appointed: "14 March 2019" },
    { name: "Priya Sharma", appointed: "2 September 2021" },
  ],
  source: {
    label: "View Companies House record",
    url: "https://find-and-update.company-information.service.gov.uk/search/companies?q=Rose%20%26%20Rye%20Bakery%20Ltd",
  },
};

/** External sources used to verify the onboarding company match. */
export type CompanyVerificationSource = {
  id: string;
  name: string;
  /** Domain key for `/logos/{domain}.png` via getLogoKitUrl. */
  logoDomain: string;
};

export const ROSE_AND_RYE_VERIFICATION_SOURCES: CompanyVerificationSource[] = [
  {
    id: "companies-house",
    name: "Companies House",
    logoDomain: "gov.uk",
  },
  {
    id: "experian",
    name: "Experian",
    logoDomain: "experian.co.uk",
  },
];

export const EXPERIAN_SOURCE: CompanyVerificationSource = {
  id: "experian",
  name: "Experian",
  logoDomain: "experian.co.uk",
};

export const COMPANIES_HOUSE_SOURCE: CompanyVerificationSource = {
  id: "companies-house",
  name: "Companies House",
  logoDomain: "gov.uk",
};

/** Company website used when drafting the welcome invoice template. */
export const ROSE_AND_RYE_WEBSITE_SOURCE: CompanyVerificationSource = {
  id: "rose-and-rye-website",
  name: "roseryebakery.co.uk",
  logoDomain: "roseryebakery.co.uk",
};

export const ROSE_AND_RYE_INVOICE_TEMPLATE_SOURCES: CompanyVerificationSource[] = [
  COMPANIES_HOUSE_SOURCE,
  ROSE_AND_RYE_WEBSITE_SOURCE,
];

/** Proactive Open Banking suggestion after the company is confirmed. */
export type SuggestedBusinessBankAccount = {
  id: string;
  institution: string;
  accountName: string;
  accountNumber: string;
  sortCode: string;
  logoDomain: string;
};

export const ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT: SuggestedBusinessBankAccount = {
  id: "barclays-current",
  institution: "Barclays",
  accountName: "Barclays Business Current",
  accountNumber: "•••• 4821",
  sortCode: "20-00-00",
  logoDomain: "barclays.co.uk",
};

export const WELCOME_COMPANY_CONFIRMATION_ACTIONS = [
  "Yes, this is my business",
  "Not my business",
] as const;

export const WELCOME_BANK_CONNECTION_ACTIONS = [
  "Connect to Barclays",
  "Choose another bank",
  "I need a business account",
] as const;

export const WELCOME_POST_BANK_ACTIONS = [
  "Continue to set up invoices",
  "See transactions",
] as const;
