import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Password from "carbon-react/lib/components/password";
import Textbox from "carbon-react/lib/components/textbox";
import ExperienceLoadingScreen, {
  EXPERIENCE_LOADING_SCREEN_ENABLED,
} from "../../components/agentic-onboarding/ExperienceLoadingScreen";
import ConstellationGrid from "../../components/ui/constellation-grid";
import OnboardingSageLogo from "../../components/onboarding/OnboardingSageLogo";
import useWelcomeOrbMotion from "../../hooks/useWelcomeOrbMotion";
import { startDemoSession } from "../../utils/demoAuthSession";
import "../../styles/onboarding-shell.css";
import "../welcome/welcome-page.css";
import "./get-started.css";

type Step = 1 | 2 | 3;
type FieldName = "email" | "firstName" | "surname" | "password" | "businessName";
type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function GetStartedPage() {
  const navigate = useNavigate();
  const surfaceRef = useRef<HTMLElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const businessNameRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPreparingExperience, setIsPreparingExperience] = useState(false);

  useWelcomeOrbMotion(surfaceRef);

  useEffect(() => {
    if (step === 1) emailRef.current?.focus();
    if (step === 2) firstNameRef.current?.focus();
    if (step === 3) businessNameRef.current?.focus();
  }, [step]);

  const clearError = (field: FieldName) => {
    setErrors((currentErrors) => {
      if (!currentErrors[field]) return currentErrors;
      return { ...currentErrors, [field]: undefined };
    });
  };

  const handleContinue = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (step === 1) {
      const trimmedEmail = email.trim();
      const emailError = !trimmedEmail
        ? "Enter your email address."
        : !EMAIL_PATTERN.test(trimmedEmail)
          ? "Enter an email address in the correct format."
          : undefined;

      if (emailError) {
        setErrors({ email: emailError });
        emailRef.current?.focus();
        return;
      }

      setEmail(trimmedEmail);
      setErrors({});
      setStep(2);
      return;
    }

    if (step === 2) {
      const nextErrors: FieldErrors = {};
      if (!firstName.trim()) nextErrors.firstName = "Enter your first name.";
      if (!surname.trim()) nextErrors.surname = "Enter your surname.";
      if (password.length < 8) {
        nextErrors.password = "Your password must contain at least 8 characters.";
      }

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        if (nextErrors.firstName) firstNameRef.current?.focus();
        return;
      }

      setFirstName(firstName.trim());
      setSurname(surname.trim());
      setErrors({});
      setStep(3);
      return;
    }

    if (!businessName.trim()) {
      setErrors({ businessName: "Enter your business name." });
      businessNameRef.current?.focus();
      return;
    }

    // PROTOTYPE: only the signed-in flag is persisted; entered account details are discarded.
    startDemoSession();
    if (EXPERIENCE_LOADING_SCREEN_ENABLED) {
      setIsPreparingExperience(true);
      return;
    }

    navigate("/welcome", { replace: true });
  };

  const openWelcomeShortcut = () => {
    // PROTOTYPE: hidden review shortcut that bypasses the account-creation flow.
    navigate("/welcome");
  };

  const handleWelcomeShortcutKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openWelcomeShortcut();
  };

  const heading =
    step === 1
      ? "Get started"
      : step === 2
        ? "Create your account"
        : "Tell us about your business";

  if (isPreparingExperience && EXPERIENCE_LOADING_SCREEN_ENABLED) {
    return <ExperienceLoadingScreen onComplete={() => navigate("/welcome", { replace: true })} />;
  }

  return (
    <main
      ref={surfaceRef}
      className="get-started onboarding-shell welcome-page--ready"
    >
      <span className="welcome-page__orb welcome-page__orb--green" aria-hidden />
      <span className="welcome-page__orb welcome-page__orb--violet" aria-hidden />
      <span className="welcome-page__orb welcome-page__orb--teal" aria-hidden />
      <ConstellationGrid />

      <div className="onboarding-shell__foreground">
        <OnboardingSageLogo
          onDoubleClickShortcut={openWelcomeShortcut}
          onShortcutKeyDown={handleWelcomeShortcutKeyDown}
        />

        <section
          className="onboarding-shell__column get-started__content"
          aria-labelledby="get-started-heading"
        >
          <header className="onboarding-shell__heading">
            <h1 id="get-started-heading">{heading}</h1>
          </header>

          <form className="onboarding-shell__panel get-started__form" noValidate onSubmit={handleContinue}>
            <div className="get-started__fields">
              {step === 1 ? (
                <Textbox
                  ref={emailRef}
                  id="get-started-email"
                  name="email"
                  label="Email address"
                  value={email}
                  error={errors.email}
                  autoComplete="email"
                  required
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearError("email");
                  }}
                />
              ) : null}

              {step === 2 ? (
                <>
                  <Textbox
                    ref={firstNameRef}
                    id="get-started-first-name"
                    name="firstName"
                    label="First name"
                    value={firstName}
                    error={errors.firstName}
                    autoComplete="given-name"
                    required
                    onChange={(event) => {
                      setFirstName(event.target.value);
                      clearError("firstName");
                    }}
                  />
                  <Textbox
                    id="get-started-surname"
                    name="surname"
                    label="Surname"
                    value={surname}
                    error={errors.surname}
                    autoComplete="family-name"
                    required
                    onChange={(event) => {
                      setSurname(event.target.value);
                      clearError("surname");
                    }}
                  />
                  <Password
                    id="get-started-password"
                    name="password"
                    label="Password"
                    inputHint="Use at least 8 characters."
                    value={password}
                    error={errors.password}
                    autoComplete="new-password"
                    required
                    onChange={(event) => {
                      setPassword(event.target.value);
                      clearError("password");
                    }}
                  />
                </>
              ) : null}

              {step === 3 ? (
                <Textbox
                  ref={businessNameRef}
                  id="get-started-business-name"
                  name="businessName"
                  label="Business name"
                  value={businessName}
                  error={errors.businessName}
                  autoComplete="organization"
                  required
                  onChange={(event) => {
                    setBusinessName(event.target.value);
                    clearError("businessName");
                  }}
                />
              ) : null}
            </div>

            <ButtonNext type="submit" variantType="primary" size="medium" fullWidth>
              Continue
            </ButtonNext>
          </form>
        </section>
      </div>
    </main>
  );
}
