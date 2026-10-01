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
  email: string;
  phoneCountry: string;
  phoneNumber: string;
  language: string;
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

export function formatNewCustomerDisplayName(draft: NewCustomerDraft): string {
  const name = [draft.firstName, draft.lastName].filter(Boolean).join(" ").trim();
  if (name) return name;
  if (draft.email) return draft.email;
  if (draft.phoneNumber) return draft.phoneNumber;
  return "This customer";
}

export function newCustomerDraftHasAddress(draft: NewCustomerDraft): boolean {
  return Boolean(
    draft.address.line1 ||
      draft.address.line2 ||
      draft.address.city ||
      draft.address.county ||
      draft.address.postcode,
  );
}

/** True when the user has entered anything worth saving (defaults like language/country alone do not count). */
export function newCustomerDraftHasEnteredData(
  draft: Pick<NewCustomerDraft, "firstName" | "lastName" | "email" | "phoneNumber" | "address">,
): boolean {
  if (
    draft.firstName.trim() ||
    draft.lastName.trim() ||
    draft.email.trim() ||
    draft.phoneNumber.trim()
  ) {
    return true;
  }
  return newCustomerDraftHasAddress(draft as NewCustomerDraft);
}

const EMPTY_ADDRESS: NewCustomerAddress = {
  line1: "",
  line2: "",
  city: "",
  county: "",
  postcode: "",
  country: "GB",
};

const LANGUAGE_ALIASES: Record<string, string> = {
  english: "en-GB",
  "english uk": "en-GB",
  "english us": "en-US",
  welsh: "cy-GB",
  french: "fr-FR",
  german: "de-DE",
  spanish: "es-ES",
};

const COUNTRY_ALIASES: Record<string, string> = {
  gb: "GB",
  uk: "GB",
  "united kingdom": "GB",
  england: "GB",
  ie: "IE",
  ireland: "IE",
  us: "US",
  usa: "US",
  "united states": "US",
  fr: "FR",
  france: "FR",
  de: "DE",
  germany: "DE",
};

/** Words that follow a name in a prompt and must not be read as a surname. */
const NAME_STOP_WORDS = new Set([
  "with",
  "and",
  "at",
  "email",
  "phone",
  "mobile",
  "who",
  "living",
  "address",
  "in",
  "from",
  "speaks",
  "language",
  "called",
  "named",
  "for",
]);

const toNameCase = (value: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : "";

function parseName(content: string): { firstName: string; lastName: string } {
  // "called" / "named" / "for" are optional — "Create customer John Smith" works too.
  const nameMatch = content.match(
    /create\s+a?\s*customers?\s+(?:(?:call(?:ed)?|named|for)\s+)?([A-Za-z][A-Za-z'-]*)(?:\s+([A-Za-z][A-Za-z'-]*))?/i,
  );
  if (!nameMatch || NAME_STOP_WORDS.has(nameMatch[1].toLowerCase())) {
    return { firstName: "", lastName: "" };
  }

  const lastName =
    nameMatch[2] && !NAME_STOP_WORDS.has(nameMatch[2].toLowerCase()) ? nameMatch[2] : "";
  return { firstName: toNameCase(nameMatch[1]), lastName: toNameCase(lastName) };
}

function parseEmail(content: string): string {
  const labeled = content.match(
    /(?:e-?mail(?:\s+address)?|email)\s*(?:is|:)?\s*([^\s,]+@[^\s,]+)/i,
  );
  if (labeled) return labeled[1];

  const bare = content.match(/\b([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})\b/i);
  return bare?.[1] ?? "";
}

function parsePhone(content: string): { phoneCountry: string; phoneNumber: string } {
  const labeled = content.match(
    /(?:phone(?:\s+number)?|mobile(?:\s+number)?|tel(?:ephone)?)\s*(?:is|:)?\s*(\+?[\d\s()-]{7,})/i,
  );
  const raw = (labeled?.[1] ?? "").trim();
  if (!raw) {
    return { phoneCountry: NEW_CUSTOMER_PHONE_COUNTRIES[0].value, phoneNumber: "" };
  }

  const digits = raw.replace(/[^\d+]/g, "");
  const matchedDial = NEW_CUSTOMER_PHONE_COUNTRIES.find((option) =>
    digits.startsWith(option.dialCode),
  );
  if (matchedDial) {
    return {
      phoneCountry: matchedDial.value,
      phoneNumber: digits.slice(matchedDial.dialCode.length).replace(/\D/g, ""),
    };
  }

  return {
    phoneCountry: NEW_CUSTOMER_PHONE_COUNTRIES[0].value,
    phoneNumber: digits.replace(/^\+/, "").replace(/\D/g, ""),
  };
}

function parseLanguage(content: string): string {
  const labeled = content.match(/language\s*(?:is|:)?\s*([A-Za-z][A-Za-z\s]+)/i);
  if (!labeled) return NEW_CUSTOMER_LANGUAGES[0].value;
  const key = labeled[1].trim().toLowerCase().replace(/\s+/g, " ");
  return LANGUAGE_ALIASES[key] ?? NEW_CUSTOMER_LANGUAGES[0].value;
}

function parseAddress(content: string): NewCustomerAddress {
  const addressMatch = content.match(
    /(?:(?:delivery|billing|shipping)\s+)?address\s*(?:is|:)\s*(.+?)(?:\.?\s*(?:Their|His|Her|Email|Phone|Mobile|Language)\b|$)/i,
  );
  const livesAtMatch = content.match(
    /(?:lives|based|located)\s+at\s+(.+?)(?:\.?\s*(?:Their|His|Her|Email|Phone|Mobile|Language)\b|$)/i,
  );
  const raw = (addressMatch?.[1] ?? livesAtMatch?.[1] ?? "").trim().replace(/[.;]+$/, "");
  if (!raw) {
    return { ...EMPTY_ADDRESS };
  }

  const parts = raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  let country = "GB";
  const lastPart = parts[parts.length - 1]?.toLowerCase() ?? "";
  if (COUNTRY_ALIASES[lastPart]) {
    country = COUNTRY_ALIASES[lastPart];
    parts.pop();
  }

  let postcode = "";
  const postcodeCandidate = parts[parts.length - 1] ?? "";
  if (/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(postcodeCandidate)) {
    postcode = postcodeCandidate.toUpperCase();
    parts.pop();
  }

  const line1 = parts[0] ?? "";
  const city = parts[1] ?? "";
  const county = parts[2] ?? "";

  // Prefer simple street / city / county when we have up to three place parts.
  if (parts.length <= 3) {
    return { line1, line2: "", city, county, postcode, country };
  }

  return {
    line1,
    line2: parts.slice(1, -1).join(", "),
    city: parts[parts.length - 1] ?? "",
    county: "",
    postcode,
    country,
  };
}

/**
 * PROTOTYPE: parse a natural-language create-customer prompt into form fields.
 * Examples:
 * - "Create a customer called John Smith. His delivery address is 123 Newbury Road, South Shields, NE33 6DE"
 * - "Create a customer named Kyle Mayne, email kyle@example.com, phone +44 7700 900123"
 */
export function parseCreateCustomerPrompt(content: string): NewCustomerDraft | null {
  const trimmed = content.trim();
  if (!/create\s+a?\s*customers?\b/i.test(trimmed)) {
    return null;
  }

  const { firstName, lastName } = parseName(trimmed);
  const email = parseEmail(trimmed);
  const { phoneCountry, phoneNumber } = parsePhone(trimmed);
  const language = parseLanguage(trimmed);
  const address = parseAddress(trimmed);
  const hasAddress = Boolean(
    address.line1 || address.line2 || address.city || address.county || address.postcode,
  );

  return {
    firstName,
    lastName,
    email,
    phoneCountry,
    phoneNumber,
    language,
    address,
    addressDisplayLines: hasAddress
      ? [
          address.line1,
          address.line2,
          address.city,
          address.county,
          address.postcode,
          address.country,
        ].filter(Boolean)
      : [],
  };
}

export function buildCreateCustomerAssistantContent(draft: NewCustomerDraft): string {
  const displayName = formatNewCustomerDisplayName(draft);
  const hasAddress = newCustomerDraftHasAddress(draft);
  const who =
    displayName === "This customer" ? "a new customer record" : `${displayName}'s customer record`;

  if (hasAddress) {
    return `I'll prepare ${who} with that delivery address for you to review and save.`;
  }

  return `I'll prepare ${who} for you to review and save.`;
}
