import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Option, Select } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { PRODUCT_SHELL_ROUTES } from "../../../data/productShellNav";
import {
  NEW_CUSTOMER_ADDRESS_COUNTRIES,
  NEW_CUSTOMER_DRAFT_LOCATION_STATE_KEY,
  NEW_CUSTOMER_LANGUAGES,
  NEW_CUSTOMER_PHONE_COUNTRIES,
  newCustomerDraftHasEnteredData,
  type NewCustomerAddress,
  type NewCustomerDraft,
} from "../../../data/newCustomerFormData";
import useUnsavedFormLeaveGuard, {
  markUnsavedFormResolved,
} from "../../../components/unsaved-form/useUnsavedFormLeaveGuard";
import PrototypeFormBanner from "../../../components/prototype/PrototypeFormBanner";
import UnsavedFormLeaveDialog from "../../../components/unsaved-form/UnsavedFormLeaveDialog";
import { COPILOT_CUSTOMER_DRAFT_EVENT } from "../../../utils/copilotFormDraftEvents";
import "./new-customer.css";

const EMPTY_ADDRESS: NewCustomerAddress = {
  line1: "",
  line2: "",
  city: "",
  county: "",
  postcode: "",
  country: "GB",
};

function readDraftFromLocationState(state: unknown): NewCustomerDraft | null {
  if (!state || typeof state !== "object") return null;
  const draft = (state as Record<string, unknown>)[NEW_CUSTOMER_DRAFT_LOCATION_STATE_KEY];
  if (!draft || typeof draft !== "object") return null;
  const candidate = draft as Partial<NewCustomerDraft>;
  if (!candidate.address || typeof candidate.address !== "object") {
    return null;
  }
  return {
    firstName: typeof candidate.firstName === "string" ? candidate.firstName : "",
    lastName: typeof candidate.lastName === "string" ? candidate.lastName : "",
    email: typeof candidate.email === "string" ? candidate.email : "",
    phoneCountry:
      typeof candidate.phoneCountry === "string"
        ? candidate.phoneCountry
        : NEW_CUSTOMER_PHONE_COUNTRIES[0].value,
    phoneNumber: typeof candidate.phoneNumber === "string" ? candidate.phoneNumber : "",
    language:
      typeof candidate.language === "string" ? candidate.language : NEW_CUSTOMER_LANGUAGES[0].value,
    address: candidate.address as NewCustomerAddress,
    addressDisplayLines: Array.isArray(candidate.addressDisplayLines)
      ? candidate.addressDisplayLines.filter((line): line is string => typeof line === "string")
      : [],
  };
}

function applyDraftToFormState(
  draft: NewCustomerDraft,
  setters: {
    setFirstName: (value: string) => void;
    setLastName: (value: string) => void;
    setLanguage: (value: string) => void;
    setEmail: (value: string) => void;
    setPhoneCountry: (value: string) => void;
    setPhoneNumber: (value: string) => void;
    setAddress: (value: NewCustomerAddress) => void;
  },
) {
  setters.setFirstName(draft.firstName);
  setters.setLastName(draft.lastName);
  setters.setLanguage(draft.language);
  setters.setEmail(draft.email);
  setters.setPhoneCountry(draft.phoneCountry);
  setters.setPhoneNumber(draft.phoneNumber);
  setters.setAddress(draft.address);
}

/**
 * Create-customer form for Sales → Customers.
 * Single-column form: customer overview and default address.
 * Prefills from Copilot when opened with location state — and again if Copilot
 * replaces the draft while this page is already open (e.g. discard → create another).
 */
export default function NewCustomerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const draftFromCopilot = readDraftFromLocationState(location.state);

  const [firstName, setFirstName] = useState(draftFromCopilot?.firstName ?? "");
  const [lastName, setLastName] = useState(draftFromCopilot?.lastName ?? "");
  const [language, setLanguage] = useState<string>(
    draftFromCopilot?.language ?? NEW_CUSTOMER_LANGUAGES[0].value,
  );
  const [email, setEmail] = useState(draftFromCopilot?.email ?? "");
  const [phoneCountry, setPhoneCountry] = useState<string>(
    draftFromCopilot?.phoneCountry ?? NEW_CUSTOMER_PHONE_COUNTRIES[0].value,
  );
  const [phoneNumber, setPhoneNumber] = useState(draftFromCopilot?.phoneNumber ?? "");
  const [address, setAddress] = useState<NewCustomerAddress>(
    draftFromCopilot?.address ?? EMPTY_ADDRESS,
  );

  // Copilot may apply a new draft while this form is already open (discard → create another).
  // Location state covers first open; the custom event covers same-page replacements.
  useEffect(() => {
    const draft = readDraftFromLocationState(location.state);
    if (!draft) return;
    applyDraftToFormState(draft, {
      setFirstName,
      setLastName,
      setLanguage,
      setEmail,
      setPhoneCountry,
      setPhoneNumber,
      setAddress,
    });
  }, [location.key, location.state]);

  useEffect(() => {
    const onDraft = (event: Event) => {
      const draft = (event as CustomEvent<NewCustomerDraft>).detail;
      if (!draft || typeof draft !== "object") return;
      applyDraftToFormState(draft, {
        setFirstName,
        setLastName,
        setLanguage,
        setEmail,
        setPhoneCountry,
        setPhoneNumber,
        setAddress,
      });
    };
    window.addEventListener(COPILOT_CUSTOMER_DRAFT_EVENT, onDraft);
    return () => window.removeEventListener(COPILOT_CUSTOMER_DRAFT_EVENT, onDraft);
  }, []);

  const formHasEnteredData = useMemo(
    () =>
      newCustomerDraftHasEnteredData({
        firstName,
        lastName,
        email,
        phoneNumber,
        address,
      }),
    [firstName, lastName, email, phoneNumber, address],
  );
  const customerLabel =
    [firstName, lastName].map((part) => part.trim()).filter(Boolean).join(" ") || "This customer";
  const leaveGuard = useUnsavedFormLeaveGuard(formHasEnteredData, {
    label: customerLabel,
    shortLabel: firstName.trim() || customerLabel,
  });

  const updateAddress = <Key extends keyof NewCustomerAddress>(
    key: Key,
    value: NewCustomerAddress[Key],
  ) => {
    setAddress((current) => ({ ...current, [key]: value }));
  };

  const leaveWithoutSaving = () => {
    const nextPath = leaveGuard.pendingPathRef.current ?? PRODUCT_SHELL_ROUTES.customers;
    markUnsavedFormResolved();
    leaveGuard.allowNextNavigation();
    leaveGuard.closeLeaveDialog();
    navigate(nextPath);
  };

  const handleSave = () => {
    // PROTOTYPE: persist locally by returning to the list — replace with create customer API.
    markUnsavedFormResolved();
    leaveGuard.allowNextNavigation();
    navigate(PRODUCT_SHELL_ROUTES.customers);
  };

  return (
    <div className="product-shell-page--full-width new-customer-page" aria-label="New customer">
      <PrototypeFormBanner />
      <header className="new-customer-page__header">
        <div className="new-customer-page__heading">
          <h1 className="new-customer-page__title">
            <Typography variant="h1" as="span" m={0}>
              New customer
            </Typography>
          </h1>
        </div>
        <div className="new-customer-page__actions">
          <ButtonNext
            variantType="secondary"
            size="medium"
            onClick={() => navigate(PRODUCT_SHELL_ROUTES.customers)}
          >
            Discard
          </ButtonNext>
          <ButtonNext variantType="primary" size="medium" onClick={handleSave}>
            Save customer
          </ButtonNext>
        </div>
      </header>

      <div className="new-customer-page__layout">
        <div className="new-customer-page__main">
          <section aria-labelledby="new-customer-overview-heading">
            <h2 id="new-customer-overview-heading" className="new-customer-section__title">
              <Typography variant="h2" as="span" m={0}>
                Overview
              </Typography>
            </h2>
            <div className="new-customer-card">
              <div className="new-customer-card__body">
                <div className="new-customer-card__row">
                  <Textbox
                    label="First name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                  />
                  <Textbox
                    label="Last name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                  />
                </div>

                <div>
                  <Select
                    label="Language"
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                  >
                    {NEW_CUSTOMER_LANGUAGES.map((option) => (
                      <Option key={option.value} text={option.text} value={option.value} />
                    ))}
                  </Select>
                  <p className="new-customer-field-hint">
                    This customer will receive notifications in this language.
                  </p>
                </div>

                <Textbox
                  label="Email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />

                <div className="new-customer-card__phone">
                  <Select
                    label="Phone number"
                    value={phoneCountry}
                    onChange={(event) => setPhoneCountry(event.target.value)}
                  >
                    {NEW_CUSTOMER_PHONE_COUNTRIES.map((option) => (
                      <Option key={option.value} text={option.text} value={option.value} />
                    ))}
                  </Select>
                  <Textbox
                    label="Number"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="new-customer-address-heading">
            <h2 id="new-customer-address-heading" className="new-customer-section__title">
              <Typography variant="h2" as="span" m={0}>
                Addresses
              </Typography>
            </h2>
            <div className="new-customer-card">
              <div className="new-customer-card__body">
                <Textbox
                  label="Address line 1"
                  value={address.line1}
                  onChange={(event) => updateAddress("line1", event.target.value)}
                />
                <Textbox
                  label="Address line 2"
                  value={address.line2}
                  onChange={(event) => updateAddress("line2", event.target.value)}
                />
                <div className="new-customer-card__row">
                  <Textbox
                    label="City"
                    value={address.city}
                    onChange={(event) => updateAddress("city", event.target.value)}
                  />
                  <Textbox
                    label="County"
                    value={address.county}
                    onChange={(event) => updateAddress("county", event.target.value)}
                  />
                </div>
                <div className="new-customer-card__row">
                  <Textbox
                    label="Postcode"
                    value={address.postcode}
                    onChange={(event) => updateAddress("postcode", event.target.value)}
                  />
                  <Select
                    label="Country"
                    value={address.country}
                    onChange={(event) => updateAddress("country", event.target.value)}
                  >
                    {NEW_CUSTOMER_ADDRESS_COUNTRIES.map((option) => (
                      <Option key={option.value} text={option.text} value={option.value} />
                    ))}
                  </Select>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <UnsavedFormLeaveDialog
        open={leaveGuard.leaveDialogOpen}
        onStay={leaveGuard.closeLeaveDialog}
        onDiscard={leaveWithoutSaving}
      />
    </div>
  );
}
