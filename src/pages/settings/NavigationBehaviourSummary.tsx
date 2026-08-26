import { IconLayoutSidebar, IconMenu2, IconNavigation } from "@tabler/icons-react";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../../components/product-shell/ShellIcon";

const GLOBAL_BEHAVIOURS = [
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

export default function NavigationBehaviourSummary() {
  return (
    <section className="navigation-settings__section" aria-labelledby="navigation-behaviour-heading">
      <Typography id="navigation-behaviour-heading" variant="h3" as="h2" mb={1}>
        Global Navigation behaviour
      </Typography>
      <ul className="navigation-settings__behaviour-list">
        {GLOBAL_BEHAVIOURS.map((behaviour) => (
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
