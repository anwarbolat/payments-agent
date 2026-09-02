import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { CopilotCompanyProfileCard } from "../../components/copilot-sidebar/CopilotCompanyProfileCard";
import {
  ROSE_AND_RYE_VERIFICATION_SOURCES,
  WELCOME_COMPANY_CONFIRMATION_ACTIONS,
  type CompaniesHouseCompanyProfile,
} from "../../data/companiesHouseData";
import { searchCompaniesHouse } from "../../data/companiesHouseSearch";
import { PRODUCT_SHELL_ORG } from "../../data/productShellNav";
import WelcomeWizardLayout, { getWelcomeFirstName } from "./WelcomeWizardLayout";
import { useWelcomeWizard } from "./WelcomeWizardContext";
import { WELCOME_ROUTES } from "./welcomeRoutes";
import "../../components/copilot-sidebar/copilot-sidebar.css";
import "./welcome-company.css";

type CompanySearchPhase = "search" | "loading" | "result";

export default function WelcomeCompanyPage() {
  const navigate = useNavigate();
  const { confirmCompany } = useWelcomeWizard();
  const firstName = getWelcomeFirstName();
  const [query, setQuery] = useState<string>(PRODUCT_SHELL_ORG.name);
  const [phase, setPhase] = useState<CompanySearchPhase>("search");
  const [profile, setProfile] = useState<CompaniesHouseCompanyProfile | null>(
    null,
  );
  const [hasAutoSearched, setHasAutoSearched] = useState(false);

  const runSearch = async (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setPhase("loading");
    const match = await searchCompaniesHouse(trimmed);
    setProfile(match);
    setPhase(match ? "result" : "search");
  };

  useEffect(() => {
    if (hasAutoSearched) return;
    setHasAutoSearched(true);
    void runSearch(PRODUCT_SHELL_ORG.name);
  }, [hasAutoSearched]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(query);
  };

  const handleConfirm = () => {
    confirmCompany();
    navigate(WELCOME_ROUTES.setup);
  };

  const handleReject = () => {
    setProfile(null);
    setPhase("search");
    setQuery("");
  };

  return (
    <WelcomeWizardLayout
      title={`${firstName}, let's confirm your business`}
      subtitle="We'll look up Companies House so Sage can personalise documents and recommendations for you."
    >
      <div className="welcome-company">
        {phase === "search" ? (
          <form className="welcome-company__search" onSubmit={handleSearchSubmit}>
            <Typography
              className="welcome-form-section__title"
              variant="h3"
              as="h2"
              mb={0}
            >
              Search for your company
            </Typography>
            <Typography
              className="welcome-form-section__description"
              variant="small"
              as="p"
              mb={0}
            >
              Enter your registered company name or company number.
            </Typography>
            <Textbox
              id="welcome-company-search"
              label="Company name or number"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Company name or number"
              autoComplete="organization"
            />
            <div className="welcome-company__actions">
              <ButtonNext
                variantType="primary"
                size="medium"
                type="submit"
                disabled={!query.trim()}
              >
                Search Companies House
              </ButtonNext>
            </div>
          </form>
        ) : null}

        {phase === "loading" ? (
          <div className="welcome-company__loading" aria-live="polite" aria-busy="true">
            <LoaderSpinner size="medium" showSpinnerLabel={false} />
            <Typography className="welcome-company__loading-label" variant="small" as="p" mb={0}>
              Searching Companies House…
            </Typography>
          </div>
        ) : null}

        {phase === "result" && profile ? (
          <section
            className="welcome-company__result"
            aria-labelledby="welcome-company-result-heading"
            aria-describedby="welcome-company-result-description"
          >
            <div className="welcome-company__result-legend">
              <Typography
                id="welcome-company-result-heading"
                className="welcome-form-section__title welcome-company__result-heading"
                variant="h3"
                as="h2"
                mb={0}
              >
                Is this your business?
              </Typography>
              <Typography
                id="welcome-company-result-description"
                className="welcome-form-section__description"
                variant="small"
                as="p"
                mb={0}
              >
                You can always change these details later
              </Typography>
            </div>

            <div className="welcome-company__profile-panel">
              <CopilotCompanyProfileCard
                profile={profile}
                messageSources={ROSE_AND_RYE_VERIFICATION_SOURCES}
              />
            </div>

            <div
              className="welcome-company__confirm-actions"
              role="group"
              aria-label="Confirm Companies House business"
            >
              <ButtonNext
                variant="default"
                variantType="subtle"
                size="medium"
                type="button"
                onClick={handleReject}
              >
                {WELCOME_COMPANY_CONFIRMATION_ACTIONS[1]}
              </ButtonNext>
              <ButtonNext
                variant="default"
                variantType="primary"
                size="medium"
                type="button"
                onClick={handleConfirm}
              >
                {WELCOME_COMPANY_CONFIRMATION_ACTIONS[0]}
              </ButtonNext>
            </div>
          </section>
        ) : null}
      </div>
    </WelcomeWizardLayout>
  );
}
