import { useNavigate } from "react-router-dom";
import {
  PROTOTYPE_PERSONA_OPTIONS,
  type PrototypePersonaPreset,
} from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import "./prototype-persona-switcher.css";

/**
 * PROTOTYPE ONLY — scaffolding for demos, not part of the product UI.
 *
 * Switches the whole playground between the product experiences we are
 * exploring. Choosing one applies its navigation style, audience, rail app and
 * selected client together, then opens that persona's landing page.
 */
export default function PrototypePersonaSwitcher() {
  const navigate = useNavigate();
  const { persona, applyPersona } = useNavigationPreferences();

  const choosePersona = (option: PrototypePersonaPreset) => {
    applyPersona(option.id);
    navigate(option.landingPath);
  };

  return (
    <aside className="prototype-persona-switcher" aria-label="Prototype controls">
      <p className="prototype-persona-switcher__caption">Prototype</p>
      <div
        className="prototype-persona-switcher__options"
        role="group"
        aria-label="Product experience"
      >
        {PROTOTYPE_PERSONA_OPTIONS.map((option) => {
          const isActive = option.id === persona;

          return (
            <button
              key={option.id}
              type="button"
              className={`prototype-persona-switcher__option${
                isActive ? " prototype-persona-switcher__option--active" : ""
              }`}
              aria-pressed={isActive}
              onClick={() => choosePersona(option)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
