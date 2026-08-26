import { IconNavigation, IconSparkles, IconUser, IconUsers } from "@tabler/icons-react";
import {
  TileSelect,
  TileSelectGroup,
} from "carbon-react/lib/components/tile-select";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../../components/product-shell/ShellIcon";
import type { NavigationAudience, NavigationMode } from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import NavigationBehaviourSummary from "./NavigationBehaviourSummary";
import "./navigation-settings.css";
import "./settings-page.css";

function isNavigationMode(value: unknown): value is NavigationMode {
  return value === "ai-accounting" || value === "global";
}

function isNavigationAudience(value: unknown): value is NavigationAudience {
  return value === "business-owner" || value === "accountant";
}

export default function NavigationSettingsPage() {
  const { mode, audience, setMode, setAudience } = useNavigationPreferences();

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
              subtitle="Default"
              description="The current lightweight navigation, unchanged from today’s prototype."
              prefixAdornment={
                <span className="navigation-settings__choice-icon" aria-hidden>
                  <ShellIcon icon={IconSparkles} size={20} />
                </span>
              }
              />
              <TileSelect
              id="navigation-style-global"
              value="global"
              title="Global Navigation"
              subtitle="Optional vision"
              description="A cross-Sage frame with app switching and a flat two-level menu."
              prefixAdornment={
                <span className="navigation-settings__choice-icon" aria-hidden>
                  <ShellIcon icon={IconNavigation} size={20} />
                </span>
              }
              />
            </TileSelectGroup>
          </div>
          {mode === "global" ? (
            <p className="navigation-settings__selection-note" role="status">
              Global Navigation is selected. Choose Back to app in the left menu to preview it.
            </p>
          ) : null}
        </section>

        {mode === "global" ? (
          <section className="navigation-settings__section">
            <div className="navigation-settings__choice-group">
              <TileSelectGroup
                name="navigation-audience"
                legend="Preview audience"
                description="This changes the apps listed in the Global Navigation app switcher."
                value={audience}
                onChange={(event) => {
                  if (isNavigationAudience(event.target.value)) setAudience(event.target.value);
                }}
              >
                <TileSelect
                id="navigation-audience-business-owner"
                value="business-owner"
                title="Business owner"
                subtitle="3 apps"
                description="Accounting, Payroll, and HR."
                prefixAdornment={
                  <span className="navigation-settings__choice-icon" aria-hidden>
                    <ShellIcon icon={IconUser} size={20} />
                  </span>
                }
                />
                <TileSelect
                id="navigation-audience-accountant"
                value="accountant"
                title="Accountant"
                subtitle="8 apps"
                description="Includes client management and connected practice tools."
                prefixAdornment={
                  <span className="navigation-settings__choice-icon" aria-hidden>
                    <ShellIcon icon={IconUsers} size={20} />
                  </span>
                }
                />
              </TileSelectGroup>
            </div>
          </section>
        ) : null}

        <NavigationBehaviourSummary />
      </div>
    </div>
  );
}
