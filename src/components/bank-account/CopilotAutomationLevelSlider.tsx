import { useId, type ChangeEvent, type CSSProperties } from "react";
import "./copilot-automation-slider.css";

export type CopilotAutomationLevel = 0 | 1 | 2;

/** Full automation: Copilot categorises and posts when confident. */
export const DEFAULT_COPILOT_AUTOMATION_LEVEL: CopilotAutomationLevel = 1;

export const COPILOT_AUTOMATION_LEVELS = [
  {
    value: 0 as CopilotAutomationLevel,
    shortLabel: "Manual",
    bannerSummary: "You code and post every transaction",
    title: "You code everything",
    description:
      "New transactions stay in Pending until you categorise and post them yourself.",
    highlights: [
      "Copilot does not suggest categories or post for you.",
      "You choose the category, contact, and VAT rate for every transaction.",
    ],
  },
  {
    value: 1 as CopilotAutomationLevel,
    shortLabel: "Suggest",
    bannerSummary: "Copilot can post automatically",
    title: "Copilot can post automatically",
    description:
      "Copilot suggests a category and any matches in Sage. You review and post when you are ready.",
    highlights: [
      "Suggestions show how confident Copilot is.",
      "Uncertain transactions stay in Pending until you post them.",
    ],
  },
  {
    value: 2 as CopilotAutomationLevel,
    shortLabel: "Auto",
    bannerSummary: "Copilot can post automatically",
    title: "Copilot can post automatically",
    description:
      "Copilot automatically codes and posts confident incoming transactions; anything uncertain stays in Pending.",
    highlights: [
      "High-confidence transactions are categorised and posted.",
      "Anything Copilot is unsure about stays in Pending for you to check.",
    ],
  },
] as const;

type CopilotAutomationLevelSliderProps = {
  value: CopilotAutomationLevel;
  onChange: (value: CopilotAutomationLevel) => void;
  /** Strip card chrome — for settings pages where the slider sits inline. */
  plain?: boolean;
};

/**
 * Three-step control for how much Copilot automates bank transaction coding.
 */
export default function CopilotAutomationLevelSlider({
  value,
  onChange,
  plain = false,
}: CopilotAutomationLevelSliderProps) {
  const labelId = useId();
  const descriptionId = useId();
  const activeLevel = COPILOT_AUTOMATION_LEVELS[value];

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(event.target.value) as CopilotAutomationLevel);
  };

  return (
    <div
      className={[
        "bank-copilot-automation-slider",
        plain ? "bank-copilot-automation-slider--plain" : null,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ "--automation-level": value } as CSSProperties}
    >
      <div className="bank-copilot-automation-slider__track-wrap">
        <div className="bank-copilot-automation-slider__track-area">
          <div className="bank-copilot-automation-slider__track" aria-hidden="true">
            <div className="bank-copilot-automation-slider__fill" />
            <div className="bank-copilot-automation-slider__dots">
              {COPILOT_AUTOMATION_LEVELS.map((level) => (
                <span
                  key={level.value}
                  className={[
                    "bank-copilot-automation-slider__dot",
                    level.value <= value
                      ? "bank-copilot-automation-slider__dot--active"
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              ))}
            </div>
            <span className="bank-copilot-automation-slider__thumb" aria-hidden="true" />
          </div>

          <input
            type="range"
            className="bank-copilot-automation-slider__input"
            min={0}
            max={2}
            step={1}
            value={value}
            onChange={handleChange}
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
            aria-label="Copilot automation level"
            aria-valuetext={`${activeLevel.title}. ${activeLevel.description}`}
          />
        </div>

        <div className="bank-copilot-automation-slider__steps" aria-hidden="true">
          {COPILOT_AUTOMATION_LEVELS.map((level) => (
            <span
              key={level.value}
              className={[
                "bank-copilot-automation-slider__step-label",
                level.value === value
                  ? "bank-copilot-automation-slider__step-label--active"
                  : null,
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--step-index": level.value } as CSSProperties}
            >
              {level.shortLabel}
            </span>
          ))}
        </div>
      </div>

      <div className="bank-copilot-automation-slider__summary">
        <p id={labelId} className="bank-copilot-automation-slider__title">
          {activeLevel.title}
        </p>
        <p id={descriptionId} className="bank-copilot-automation-slider__description">
          {activeLevel.description}
        </p>
        <ul className="bank-copilot-automation-slider__highlights">
          {activeLevel.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
