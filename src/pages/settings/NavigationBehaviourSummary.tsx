import { IconLayoutSidebar, IconMenu2, IconNavigation } from "@tabler/icons-react";
import Typography from "carbon-react/lib/components/typography";
import type { NavigationMode } from "../../data/globalNavigation";
import ShellIcon from "../../components/product-shell/ShellIcon";

const GLOBAL_V1_BEHAVIOURS = [
  {
    id: "desktop",
    label: "Wide screens",
    description: "App choice and the complete flat navigation stay visible.",
    icon: IconLayoutSidebar,
  },
  {
    id: "compact",
    label: "Smaller screens",
    description: "The rail becomes icon-only, with labels on hover and keyboard focus.",
    icon: IconNavigation,
  },
  {
    id: "mobile",
    label: "Mobile screens",
    description: "The rail moves off-screen and reopens from the menu button.",
    icon: IconMenu2,
  },
] as const;

const GLOBAL_V2_BEHAVIOURS = [
  {
    id: "desktop",
    label: "Wide screens",
    description: "The Sage mark, icon rail, collapse control, business name, and area list stay visible.",
    icon: IconLayoutSidebar,
  },
  {
    id: "compact",
    label: "Smaller screens",
    description: "The two-pane navigation stays available until the mobile breakpoint.",
    icon: IconNavigation,
  },
  {
    id: "mobile",
    label: "Mobile screens",
    description: "The two-pane navigation moves off-screen and reopens from the menu button.",
    icon: IconMenu2,
  },
] as const;

export default function NavigationBehaviourSummary({
  mode = "ai-accounting",
}: {
  mode?: NavigationMode;
}) {
  const isV2 = mode === "global-v2";
  const behaviours = isV2 ? GLOBAL_V2_BEHAVIOURS : GLOBAL_V1_BEHAVIOURS;

  return (
    <section className="navigation-settings__section" aria-labelledby="navigation-behaviour-heading">
      <Typography id="navigation-behaviour-heading" variant="section-heading" as="h2" mb={3}>
        {isV2 ? "Global Navigation - V2 behaviour" : "Global Navigation - V1 behaviour"}
      </Typography>
      <ul className="navigation-settings__behaviour-list">
        {behaviours.map((behaviour) => (
          <li key={behaviour.id} className="navigation-settings__behaviour">
            <span className="navigation-settings__behaviour-icon" aria-hidden>
              <ShellIcon icon={behaviour.icon} size={18} />
            </span>
            <span className="navigation-settings__behaviour-copy">
              <strong>{behaviour.label}</strong>
              <span>{behaviour.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
