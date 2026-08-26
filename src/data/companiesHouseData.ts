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
    { name: "Kyle Mayne", appointed: "14 March 2019" },
    { name: "Priya Sharma", appointed: "2 September 2021" },
  ],
  source: {
    label: "View Companies House record",
    url: "https://find-and-update.company-information.service.gov.uk/search/companies?q=Rose%20%26%20Rye%20Bakery%20Ltd",
  },
};

export const WELCOME_COMPANY_CONFIRMATION_ACTIONS = [
  "Yes, this is my business",
  "Not my company",
] as const;
