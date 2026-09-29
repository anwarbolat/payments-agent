// MOCK DATA — replace with real API responses

export const NEW_CUSTOMER_LANGUAGES = [
  { value: "en-GB", text: "English [Default]" },
  { value: "en-US", text: "English (United States)" },
  { value: "cy-GB", text: "Welsh" },
  { value: "fr-FR", text: "French" },
  { value: "de-DE", text: "German" },
  { value: "es-ES", text: "Spanish" },
] as const;

export const NEW_CUSTOMER_PHONE_COUNTRIES = [
  { value: "GB", text: "🇬🇧 +44", dialCode: "+44" },
  { value: "IE", text: "🇮🇪 +353", dialCode: "+353" },
  { value: "US", text: "🇺🇸 +1", dialCode: "+1" },
  { value: "FR", text: "🇫🇷 +33", dialCode: "+33" },
  { value: "DE", text: "🇩🇪 +49", dialCode: "+49" },
] as const;

export const NEW_CUSTOMER_ADDRESS_COUNTRIES = [
  { value: "GB", text: "United Kingdom" },
  { value: "IE", text: "Ireland" },
  { value: "US", text: "United States" },
  { value: "FR", text: "France" },
  { value: "DE", text: "Germany" },
] as const;

export type NewCustomerAddress = {
  line1: string;
  line2: string;
  city: string;
  county: string;
  postcode: string;
  country: string;
};

/** Prefill payload for `/customers/new` from Copilot (or other entry points). */
export type NewCustomerDraft = {
  firstName: string;
  lastName: string;
  address: NewCustomerAddress;
  /** Lines shown under the Address group in the Copilot summary card. */
  addressDisplayLines: string[];
};

export const NEW_CUSTOMER_DRAFT_LOCATION_STATE_KEY = "newCustomerDraft";

export function formatNewCustomerAddress(address: NewCustomerAddress): string {
  const countryLabel =
    NEW_CUSTOMER_ADDRESS_COUNTRIES.find((option) => option.value === address.country)?.text ??
    address.country;
  return [address.line1, address.line2, address.city, address.county, address.postcode, countryLabel]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

/**
 * PROTOTYPE: parse a natural-language create-customer prompt.
 * Example: "Create a customers called John Smith. His delivery address is 123 Newbury Road, South Shields, NE33 6DE"
 */
export function parseCreateCustomerPrompt(content: string): NewCustomerDraft | null {
  const trimmed = content.trim();
  if (!/create\s+a?\s*customers?\b/i.test(trimmed)) {
    return null;
  }

  const nameMatch = trimmed.match(
    /create\s+a?\s*customers?\s+(?:call(?:ed)?|named)?\s+([A-Za-z]+)\s+([A-Za-z]+)/i,
  );
  if (!nameMatch) {
    return null;
  }

  const firstName = nameMatch[1];
  const lastName = nameMatch[2];

  let line1 = "";
  let city = "";
  let postcode = "";
  const addressMatch = trimmed.match(/(?:delivery\s+)?address\s+is\s+(.+?)\s*$/i);
  if (addressMatch) {
    const parts = addressMatch[1]
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    line1 = parts[0] ?? "";
    city = parts[1] ?? "";
    postcode = parts[2] ?? "";
  }

  const country = "GB";
  const address: NewCustomerAddress = {
    line1,
    line2: "",
    city,
    county: "",
    postcode,
    country,
  };

  return {
    firstName,
    lastName,
    address,
    // Street / city / postcode / country only — name is already listed above.
    addressDisplayLines: [line1, city, postcode, country].filter(Boolean),
  };
}

export function buildCreateCustomerAssistantContent(draft: NewCustomerDraft): string {
  return `I'll prepare ${draft.firstName} ${draft.lastName}'s customer record with that delivery address for you to review and save.`;
}
