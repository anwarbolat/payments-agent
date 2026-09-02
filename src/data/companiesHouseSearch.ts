// MOCK DATA — replace with a live Companies House API request.
import {
  ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
  type CompaniesHouseCompanyProfile,
} from "./companiesHouseData";

const MOCK_SEARCH_DELAY_MS = 700;

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Prototype lookup — any non-empty query returns the Rose & Rye demo profile. */
export async function searchCompaniesHouse(
  query: string,
): Promise<CompaniesHouseCompanyProfile | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  await delay(MOCK_SEARCH_DELAY_MS);
  return ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE;
}
