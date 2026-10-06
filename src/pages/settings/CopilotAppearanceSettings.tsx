import { RadioButton, RadioButtonGroup } from "carbon-react/lib/components/radio-button";
import Typography from "carbon-react/lib/components/typography";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import "./navigation-settings.css";

export default function CopilotAppearanceSettings({
  headingLevel = "section",
}: {
  headingLevel?: "section" | "subsection";
}) {
  const { copilotAppearance, setCopilotAppearance } = useNavigationPreferences();

  return (
    <section className="navigation-settings__section" aria-labelledby="copilot-appearance-heading">
      <Typography
        id="copilot-appearance-heading"
        variant={headingLevel === "section" ? "section-heading" : "section-subheading"}
        as={headingLevel === "section" ? "h2" : "h3"}
        mb={1}
      >
        Copilot appearance
      </Typography>
      <Typography variant="p" as="p" mb={2}>
        Choose how to access Copilot while working. Hover menu shows the floating input. Sidebar only shows the Copilot button in the top navigation.
      </Typography>
      <RadioButtonGroup
        name="copilot-appearance"
        value={copilotAppearance}
        size="small"
        onChange={(event) => {
          const value = event.target.value;
          if (value === "hover-menu" || value === "sidebar-only") setCopilotAppearance(value);
        }}
      >
        <div className="navigation-settings__radio-option">
          <RadioButton id="copilot-appearance-sidebar-only" value="sidebar-only" label="Sidebar only" />
        </div>
        <div className="navigation-settings__radio-option">
          <RadioButton id="copilot-appearance-hover-menu" value="hover-menu" label="Hover menu" />
        </div>
      </RadioButtonGroup>
    </section>
  );
}
