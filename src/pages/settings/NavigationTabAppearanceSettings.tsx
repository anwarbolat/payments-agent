import "./navigation-settings.css";
import {
  RadioButton,
  RadioButtonGroup,
} from "carbon-react/lib/components/radio-button";
import Typography from "carbon-react/lib/components/typography";
import {
  isNavigationTabAppearance,
  type NavigationTabAppearance,
} from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";

const DEFAULT_HEADING = "Navigation tab appearance";

type NavigationTabAppearanceHeadingLevel = "section" | "subsection";

const HEADING_TYPOGRAPHY: Record<
  NavigationTabAppearanceHeadingLevel,
  { variant: "section-heading" | "section-subheading"; as: "h2" | "h3" }
> = {
  section: { variant: "section-heading", as: "h2" },
  subsection: { variant: "section-subheading", as: "h3" },
};

type NavigationTabAppearanceSettingsProps = {
  /** Subsection title under the page or parent section heading. */
  heading?: string;
  /** Section = h2 on the type ramp; subsection = h3 under another section heading. */
  headingLevel?: NavigationTabAppearanceHeadingLevel;
};

export default function NavigationTabAppearanceSettings({
  heading = DEFAULT_HEADING,
  headingLevel = "section",
}: NavigationTabAppearanceSettingsProps) {
  const { navTabAppearance, setNavTabAppearance } = useNavigationPreferences();
  const headingTypography = HEADING_TYPOGRAPHY[headingLevel];

  return (
    <section
      className="navigation-settings__section"
      aria-labelledby="navigation-tab-appearance-heading"
    >
      <Typography
        id="navigation-tab-appearance-heading"
        variant={headingTypography.variant}
        as={headingTypography.as}
        mb={1}
      >
        {heading}
      </Typography>
      <RadioButtonGroup
        name="navigation-tab-appearance"
        value={navTabAppearance}
        onChange={(event) => {
          const value = event.target.value as NavigationTabAppearance;
          if (isNavigationTabAppearance(value)) setNavTabAppearance(value);
        }}
        size="small"
      >
        <div className="navigation-settings__radio-option">
          <RadioButton
            id="navigation-tab-appearance-icons-and-text"
            value="icons-and-text"
            label="Icons & text"
          />
        </div>
        <div className="navigation-settings__radio-option">
          <RadioButton
            id="navigation-tab-appearance-icons-only"
            value="icons-only"
            label="Icons only"
          />
        </div>
        <div className="navigation-settings__radio-option">
          <RadioButton
            id="navigation-tab-appearance-text-only"
            value="text-only"
            label="Text only"
          />
        </div>
      </RadioButtonGroup>
    </section>
  );
}
