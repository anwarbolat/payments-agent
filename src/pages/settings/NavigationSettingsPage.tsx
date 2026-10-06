import {
  TileSelect,
  TileSelectGroup,
} from "carbon-react/lib/components/tile-select";
import Typography from "carbon-react/lib/components/typography";
import { useNavigate } from "react-router-dom";
import {
  isGlobalNavigationMode,
  isNavigationMode,
  type NavigationAudience,
} from "../../data/globalNavigation";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import NavigationBehaviourSummary from "./NavigationBehaviourSummary";
import NavigationTabAppearanceSettings from "./NavigationTabAppearanceSettings";
import CopilotAppearanceSettings from "./CopilotAppearanceSettings";
import "./navigation-settings.css";
import "./settings-page.css";

function isNavigationAudience(value: unknown): value is NavigationAudience {
  return value === "business-owner" || value === "accountant";
}

/** TileSelect always requires a selection here — no Deselect action. */
function suppressTileDeselect() {
  return <></>;
}

export default function NavigationSettingsPage() {
  const navigate = useNavigate();
  const { mode, audience, setMode, setAudience } = useNavigationPreferences();
  const isGlobalSelected = isGlobalNavigationMode(mode);

  return (
    <div className="product-shell-page settings-page navigation-settings-page">
      <header className="navigation-settings__header">
        <Typography variant="h1" as="h1" mb={1}>
          Navigation
        </Typography>
        <Typography variant="p" as="p" m={0}>
          Choose the navigation framework to preview. Changes apply immediately and are saved in
          this browser.
        </Typography>
      </header>

      <div className="navigation-settings__content">
        <section className="navigation-settings__section">
          <div className="navigation-settings__choice-group">
            <TileSelectGroup
              name="navigation-style"
              legend="Navigation style"
              description="AI Accounting Navigation remains the default experience."
              value={mode}
              onChange={(event) => {
                if (isNavigationMode(event.target.value)) setMode(event.target.value);
              }}
            >
              <TileSelect
                id="navigation-style-ai-accounting"
                value="ai-accounting"
                title="AI Accounting Navigation"
                description="The current lightweight navigation — the default experience, unchanged from today’s prototype."
                customActionButton={suppressTileDeselect}
              />
              <TileSelect
                id="navigation-style-global"
                value="global"
                title="Global Navigation - V1"
                description="An optional vision with a cross-Sage frame, app switching, and a flat two-level menu."
                customActionButton={suppressTileDeselect}
              />
              <TileSelect
                id="navigation-style-global-v2"
                value="global-v2"
                title="Global Navigation - V2"
                description="A two-pane Sage rail: icons switch areas, and the panel lists that area’s navigation."
                customActionButton={suppressTileDeselect}
              />
            </TileSelectGroup>
          </div>
          {isGlobalSelected ? (
            <p className="navigation-settings__selection-note" role="status">
              {mode === "global-v2" ? "Global Navigation - V2" : "Global Navigation - V1"} is
              selected. Choose Back to app in the left menu to preview it.
            </p>
          ) : null}
        </section>

        {isGlobalSelected ? (
          <section className="navigation-settings__section">
            <div className="navigation-settings__choice-group">
              <TileSelectGroup
                name="navigation-audience"
                legend="Preview audience"
                description={
                  mode === "global-v2"
                    ? "This changes the icons in the Global Navigation rail and the areas they open."
                    : "This changes the apps listed in the Global Navigation app switcher."
                }
                value={audience}
                onChange={(event) => {
                  if (!isNavigationAudience(event.target.value)) return;
                  setAudience(event.target.value);
                  if (event.target.value === "accountant") {
                    navigate(PRODUCT_SHELL_ROUTES.clients);
                  }
                }}
              >
                <TileSelect
                  id="navigation-audience-business-owner"
                  value="business-owner"
                  title="Business owner"
                  description={
                    mode === "global-v2"
                      ? "4 areas — Home, Accounting, Payroll, and HR."
                      : "3 apps — Accounting, Payroll, and HR."
                  }
                  customActionButton={suppressTileDeselect}
                />
                <TileSelect
                  id="navigation-audience-accountant"
                  value="accountant"
                  title="Accountant"
                  description={
                    mode === "global-v2"
                      ? "Home plus 8 apps — includes client management and connected practice tools."
                      : "8 apps — includes client management and connected practice tools."
                  }
                  customActionButton={suppressTileDeselect}
                />
              </TileSelectGroup>
            </div>
          </section>
        ) : null}

        <NavigationTabAppearanceSettings />
        <CopilotAppearanceSettings />

        <NavigationBehaviourSummary mode={mode} />
      </div>
    </div>
  );
}
