import { useEffect, useId, useState, type ReactNode } from "react";
import { IconChevronLeft } from "@tabler/icons-react";
import {
  RadioButton,
  RadioButtonGroup,
} from "carbon-react/lib/components/radio-button";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import { useCopilotFloatingAlwaysShowInput } from "../../hooks/useCopilotFloatingAlwaysShowInput";
import { useCopilotLoadingWaitMultiplier } from "../../hooks/useCopilotLoadingWaitMultiplier";
import { useCopilotResponseLoaderStyle } from "../../hooks/useCopilotResponseLoaderStyle";
import { useCopilotShowMode } from "../../hooks/useCopilotShowMode";
import {
  COPILOT_LOADING_WAIT_MULTIPLIERS,
  isCopilotLoadingWaitMultiplier,
} from "../../utils/copilotLoadingWait";
import {
  COPILOT_RESPONSE_LOADER_STYLES,
  copilotResponseLoaderStyleLabel,
  type CopilotResponseLoaderStyle,
} from "../../utils/copilotResponseLoaderStyle";
import type { CopilotShowMode } from "../../utils/copilotShowMode";
import ShellIcon from "../product-shell/ShellIcon";
import CopilotWaitIndicator from "./CopilotWaitIndicator";

type CopilotConversationsSettingsProps = {
  onBack: () => void;
};

type CopilotPresentationChoice = CopilotShowMode;

type PlaceholderSetting = {
  id: string;
  label: string;
  help: string;
  defaultChecked: boolean;
};

/** PROTOTYPE: visual placeholders only — not persisted or wired to product behaviour. */
const PLACEHOLDER_SETTINGS: readonly PlaceholderSetting[] = [
  {
    id: "suggestions",
    label: "Show suggested prompts",
    help: "Offer quick-start ideas when a chat is empty.",
    defaultChecked: true,
  },
  {
    id: "memory",
    label: "Remember recent context",
    help: "Let Copilot use details from earlier chats in this session.",
    defaultChecked: true,
  },
  {
    id: "sounds",
    label: "Play sound on reply",
    help: "A short cue when Copilot finishes a response.",
    defaultChecked: false,
  },
];

/** Mini shell with a fixed right rail — “always there beside the page”. */
function SidebarPresentationIllustration() {
  return (
    <div
      className="ask-sage__copilot-presentation-sketch ask-sage__copilot-presentation-sketch--sidebar"
      aria-hidden="true"
    >
      <div className="ask-sage__copilot-presentation-sketch__chrome">
        <span className="ask-sage__copilot-presentation-sketch__dot" />
        <span className="ask-sage__copilot-presentation-sketch__dot" />
        <span className="ask-sage__copilot-presentation-sketch__dot" />
      </div>
      <div className="ask-sage__copilot-presentation-sketch__body">
        <div className="ask-sage__copilot-presentation-sketch__nav" />
        <div className="ask-sage__copilot-presentation-sketch__page">
          <span className="ask-sage__copilot-presentation-sketch__bar" />
          <span className="ask-sage__copilot-presentation-sketch__bar ask-sage__copilot-presentation-sketch__bar--short" />
          <span className="ask-sage__copilot-presentation-sketch__block" />
        </div>
        <div className="ask-sage__copilot-presentation-sketch__rail">
          <span className="ask-sage__copilot-presentation-sketch__rail-chip" />
          <span className="ask-sage__copilot-presentation-sketch__bar ask-sage__copilot-presentation-sketch__bar--rail" />
          <span className="ask-sage__copilot-presentation-sketch__bar ask-sage__copilot-presentation-sketch__bar--rail-short" />
        </div>
      </div>
    </div>
  );
}

/** Mini shell with a floating chat bubble over the page corner. */
function FloatingPresentationIllustration() {
  return (
    <div
      className="ask-sage__copilot-presentation-sketch ask-sage__copilot-presentation-sketch--floating"
      aria-hidden="true"
    >
      <div className="ask-sage__copilot-presentation-sketch__chrome">
        <span className="ask-sage__copilot-presentation-sketch__dot" />
        <span className="ask-sage__copilot-presentation-sketch__dot" />
        <span className="ask-sage__copilot-presentation-sketch__dot" />
      </div>
      <div className="ask-sage__copilot-presentation-sketch__body">
        <div className="ask-sage__copilot-presentation-sketch__nav" />
        <div className="ask-sage__copilot-presentation-sketch__page ask-sage__copilot-presentation-sketch__page--full">
          <span className="ask-sage__copilot-presentation-sketch__bar" />
          <span className="ask-sage__copilot-presentation-sketch__bar ask-sage__copilot-presentation-sketch__bar--short" />
          <span className="ask-sage__copilot-presentation-sketch__block" />
          <div className="ask-sage__copilot-presentation-sketch__float">
            <span className="ask-sage__copilot-presentation-sketch__float-chip" />
            <span className="ask-sage__copilot-presentation-sketch__bar ask-sage__copilot-presentation-sketch__bar--float" />
          </div>
        </div>
      </div>
    </div>
  );
}

type PresentationOptionProps = {
  value: CopilotPresentationChoice;
  label: string;
  selected: boolean;
  name: string;
  onSelect: (value: CopilotPresentationChoice) => void;
  illustration: ReactNode;
};

function PresentationOption({
  value,
  label,
  selected,
  name,
  onSelect,
  illustration,
}: PresentationOptionProps) {
  const optionId = `${name}-${value}`;

  return (
    <label
      htmlFor={optionId}
      className={[
        "ask-sage__copilot-presentation-option",
        selected ? "ask-sage__copilot-presentation-option--selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        id={optionId}
        className="ask-sage__copilot-presentation-option__input"
        type="radio"
        name={name}
        value={value}
        checked={selected}
        onChange={() => onSelect(value)}
      />
      <div className="ask-sage__copilot-presentation-option__preview">{illustration}</div>
      <span className="ask-sage__copilot-presentation-option__label">{label}</span>
    </label>
  );
}

type LoaderStyleOptionProps = {
  style: CopilotResponseLoaderStyle;
  selected: boolean;
  name: string;
  onSelect: (style: CopilotResponseLoaderStyle) => void;
};

/** Preview card — like a Figma component instance picker for the wait animation. */
function LoaderStyleOption({
  style,
  selected,
  name,
  onSelect,
}: LoaderStyleOptionProps) {
  const optionId = `${name}-${style}`;

  return (
    <label
      htmlFor={optionId}
      className={[
        "ask-sage__copilot-loader-option",
        selected ? "ask-sage__copilot-loader-option--selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        id={optionId}
        className="ask-sage__copilot-loader-option__input"
        type="radio"
        name={name}
        value={style}
        checked={selected}
        onChange={() => onSelect(style)}
      />
      <div className="ask-sage__copilot-loader-option__preview" aria-hidden="true">
        <CopilotWaitIndicator style={style} phase={1} preview />
      </div>
      <span className="ask-sage__copilot-loader-option__label">
        {copilotResponseLoaderStyleLabel(style)}
      </span>
    </label>
  );
}

/**
 * Placeholder Copilot settings inside the Recents panel.
 * Header matches the Recents back pattern — labeled control to return to the list.
 */
export default function CopilotConversationsSettings({
  onBack,
}: CopilotConversationsSettingsProps) {
  const switchIdPrefix = useId();
  const alwaysShowInputId = useId();
  const loaderStyleHeadingId = useId();
  const waitMultiplierName = useId();
  const presentationName = useId();
  const howToShowHeadingId = useId();

  const [loaderStyle, setLoaderStyle] = useCopilotResponseLoaderStyle("dots");
  const [waitMultiplier, setWaitMultiplier] = useCopilotLoadingWaitMultiplier(1);
  const [presentation, setPresentation] = useCopilotShowMode("sidebar");
  const [alwaysShowInput, setAlwaysShowInput] = useCopilotFloatingAlwaysShowInput(false);
  const [checkedById, setCheckedById] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      PLACEHOLDER_SETTINGS.map((setting) => [setting.id, setting.defaultChecked]),
    ),
  );

  // Escape returns to Recents before the parent closes the whole history panel.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onBack();
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onBack]);

  return (
    <div className="ask-sage__conversations ask-sage__conversations--settings">
      <header className="ask-sage__task-header ask-sage__conversations-header">
        <div className="ask-sage__task-header-leading">
          <button
            type="button"
            className="ask-sage__task-header-action ask-sage__task-header-action--labeled"
            title="Back to Recents"
            onClick={onBack}
          >
            <ShellIcon icon={IconChevronLeft} size={18} />
            <span className="ask-sage__recents-trigger-label">Recents</span>
          </button>
        </div>
      </header>

      <div className="ask-sage__conversations-body ask-sage__conversations-settings-body">
        <Typography
          variant="strong"
          as="h2"
          mb={1}
          className="ask-sage__conversations-settings-title"
        >
          Copilot settings
        </Typography>
        <p className="ask-sage__conversations-settings-intro">
          Choose how Copilot appears while you work. Some options below are
          placeholders for this prototype.
        </p>

        {/* 1 — How Copilot appears in the product */}
        <section className="ask-sage__conversations-settings-section ask-sage__conversations-settings-section--presentation">
          <h3
            id={howToShowHeadingId}
            className="ask-sage__conversations-settings-subtitle"
          >
            How to show Copilot
          </h3>
          <p className="ask-sage__conversations-settings-help">
            Sidebar keeps Copilot beside your work. Floating uses a pill on the
            page — send opens the chat sidebar when you need it.
          </p>

          <div
            className="ask-sage__copilot-presentation-options"
            role="radiogroup"
            aria-labelledby={howToShowHeadingId}
          >
            <PresentationOption
              value="sidebar"
              label="Sidebar"
              selected={presentation === "sidebar"}
              name={presentationName}
              onSelect={setPresentation}
              illustration={<SidebarPresentationIllustration />}
            />
            <PresentationOption
              value="floating"
              label="Floating"
              selected={presentation === "floating"}
              name={presentationName}
              onSelect={setPresentation}
              illustration={<FloatingPresentationIllustration />}
            />
          </div>
        </section>

        {/* 2 — Floating-only: keep the ask field open vs click-to-open pill */}
        {presentation === "floating" ? (
          <ul className="ask-sage__conversations-settings-list">
            <li className="ask-sage__conversations-settings-item">
              <Switch
                id={alwaysShowInputId}
                name="copilot-setting-always-show-input"
                label="Always show input"
                labelInline
                labelWidth={70}
                size="small"
                checked={alwaysShowInput}
                onChange={() => setAlwaysShowInput(!alwaysShowInput)}
              />
              <p className="ask-sage__conversations-settings-help">
                Keep the Ask Copilot field at the bottom of the page. Scroll down
                to shrink it to the icon; scroll up to expand it again.
              </p>
            </li>
          </ul>
        ) : null}

        <section className="ask-sage__conversations-settings-section">
          <h3
            id={loaderStyleHeadingId}
            className="ask-sage__conversations-settings-subtitle"
          >
            Response loader
          </h3>
          <p className="ask-sage__conversations-settings-help">
            Choose what appears while Copilot prepares a reply. Orb uses{" "}
            <a
              href="https://www.thinkingorbs.com"
              target="_blank"
              rel="noreferrer"
            >
              Thinking Orbs
            </a>
            .
          </p>
          <div
            className="ask-sage__copilot-loader-options"
            role="radiogroup"
            aria-labelledby={loaderStyleHeadingId}
          >
            {COPILOT_RESPONSE_LOADER_STYLES.map((style) => (
              <LoaderStyleOption
                key={style}
                style={style}
                selected={loaderStyle === style}
                name="copilot-response-loader-style"
                onSelect={setLoaderStyle}
              />
            ))}
          </div>
        </section>

        <section className="ask-sage__conversations-settings-section">
          {/* PROTOTYPE: stretches simulated wait so loading phases are easier to review */}
          <RadioButtonGroup
            name={waitMultiplierName}
            legend="Loading wait time"
            value={String(waitMultiplier)}
            size="small"
            onChange={(event) => {
              const next = Number(event.target.value);
              if (isCopilotLoadingWaitMultiplier(next)) {
                setWaitMultiplier(next);
              }
            }}
          >
            {COPILOT_LOADING_WAIT_MULTIPLIERS.map((multiplier) => (
              <div
                key={multiplier}
                className="ask-sage__conversations-settings-radio"
              >
                <RadioButton
                  id={`${waitMultiplierName}-${multiplier}`}
                  value={String(multiplier)}
                  label={
                    multiplier === 1
                      ? "1× — standard"
                      : multiplier === 2
                        ? "2× — extended"
                        : "3× — longest"
                  }
                />
              </div>
            ))}
          </RadioButtonGroup>
          <p className="ask-sage__conversations-settings-help">
            How long Copilot stays in the loading state before a reply. Useful for reviewing
            analysing, fetching, and preparing.
          </p>
        </section>

        <ul className="ask-sage__conversations-settings-list">
          {PLACEHOLDER_SETTINGS.map((setting) => (
            <li key={setting.id} className="ask-sage__conversations-settings-item">
              <Switch
                id={`${switchIdPrefix}-${setting.id}`}
                name={`copilot-setting-${setting.id}`}
                label={setting.label}
                labelInline
                labelWidth={70}
                size="small"
                checked={checkedById[setting.id] ?? setting.defaultChecked}
                onChange={() => {
                  setCheckedById((previous) => ({
                    ...previous,
                    [setting.id]: !previous[setting.id],
                  }));
                }}
              />
              <p className="ask-sage__conversations-settings-help">{setting.help}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
