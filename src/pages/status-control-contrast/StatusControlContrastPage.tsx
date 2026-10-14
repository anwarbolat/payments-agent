import { useState } from "react";
import Typography from "carbon-react/lib/components/typography";

import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import "../../components/list-page/list-page.css";
import "./status-control-contrast.css";

type StatusId = "draft" | "completed";

const STATUS_OPTIONS = [
  { id: "draft" as const, label: "Draft", panelId: "scc-panel-draft" },
  { id: "completed" as const, label: "Completed", panelId: "scc-panel-completed" },
] as const;

type OptionDemo = {
  id: string;
  title: string;
  tag: string;
  body: string;
  canvasHint: string;
  /** Extra class on the control wrapper — demo-only overrides */
  optionClass?: string;
  canvasClass?: string;
  /** Soft toolbar band behind the control (option 6) */
  band?: boolean;
  /** Underline pattern instead of segmented control (option 4) */
  underline?: boolean;
};

const DEMOS: OptionDemo[] = [
  {
    id: "current",
    title: "0. Current (baseline)",
    tag: "As shipped",
    body: "Track Major050, white Yang100 thumb + boxShadow090 — fights a white page canvas.",
    canvasHint: "Page canvas: Yang100 (white)",
  },
  {
    id: "1",
    title: "1. Darken the track only",
    tag: "Lightest change",
    body: "Keep the white thumb; move track Major050 → Major100 so inactive sits on clearer grey.",
    canvasHint: "Page canvas: Yang100 (white)",
    optionClass: "scc-option--darker-track",
  },
  {
    id: "2",
    title: "2. Strengthen the thumb chrome",
    tag: "Same structure",
    body: "Stronger elevation (boxShadow100) plus a Major075 ring on the thumb — more separation without changing page colour.",
    canvasHint: "Page canvas: Yang100 (white)",
    optionClass: "scc-option--stronger-thumb",
  },
  {
    id: "1-2",
    title: "1+2. Darker track + stronger thumb",
    tag: "Practical pick",
    body: "Combined — usually the best balance if we stay with the segmented control.",
    canvasHint: "Page canvas: Yang100 (white)",
    optionClass: "scc-option--darker-track-stronger-thumb",
  },
  {
    id: "3",
    title: "3. Invert the active treatment",
    tag: "Filled selected",
    body: "Tinted thumb (Major025) instead of white card — active reads as filled, not white-on-white.",
    canvasHint: "Page canvas: Yang100 (white)",
    optionClass: "scc-option--tinted-thumb",
  },
  {
    id: "4",
    title: "4. Drop the white-pill metaphor",
    tag: "Underline / tabs",
    body: "Selected via underline + weight — no white surface to clash with the canvas.",
    canvasHint: "Page canvas: Yang100 (white)",
    underline: true,
  },
  {
    id: "5",
    title: "5. Soften the page canvas",
    tag: "Page-level",
    body: "Keep the current control; put it on Major010 so the white thumb pops. Ripples across the whole page.",
    canvasHint: "Page canvas: Major010",
    canvasClass: "scc-canvas--soft",
  },
  {
    id: "6",
    title: "6. Control on its own band",
    tag: "Local mid-ground",
    body: "Toolbar strip in Major010 behind the switcher — track + thumb get a stable mid-ground; page can stay white.",
    canvasHint: "Page canvas: Yang100 · band: Major010",
    band: true,
  },
];

function UnderlineStatusControl({
  activeId,
  onChange,
}: {
  activeId: StatusId;
  onChange: (id: StatusId) => void;
}) {
  return (
    <div className="scc-underline" role="group" aria-label="Filter transactions by status">
      {STATUS_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          className="scc-underline__button"
          aria-pressed={activeId === option.id}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function OptionCard({ demo }: { demo: OptionDemo }) {
  const [activeId, setActiveId] = useState<StatusId>("completed");

  const control = demo.underline ? (
    <UnderlineStatusControl activeId={activeId} onChange={setActiveId} />
  ) : (
    <div className={demo.optionClass}>
      <ListPageStatusControl
        activeId={activeId}
        ariaLabel="Filter transactions by status"
        onChange={setActiveId}
        options={STATUS_OPTIONS}
      />
    </div>
  );

  return (
    <article className="scc-card">
      <header className="scc-card__header">
        <span className="scc-card__tag">{demo.tag}</span>
        <h2 className="scc-card__title">{demo.title}</h2>
        <p className="scc-card__body">{demo.body}</p>
      </header>

      <div className={["scc-canvas", demo.canvasClass].filter(Boolean).join(" ")}>
        <p className="scc-canvas__hint">{demo.canvasHint}</p>
        {demo.band ? <div className="scc-canvas__band">{control}</div> : control}
        {/* Placeholder list block — helps judge contrast against “content” */}
        <div className="scc-canvas__placeholder" aria-hidden="true" />
      </div>
    </article>
  );
}

/**
 * TEMP playground page — compare status-control contrast options side by side.
 * Route: /status-control-contrast
 */
export default function StatusControlContrastPage() {
  return (
    <div className="scc-page pageContent">
      <header className="scc-page__intro">
        <Typography variant="h1" as="h1">
          Status control contrast options
        </Typography>
        <p className="scc-page__meta">
          Temporary exploration — Draft / Completed switcher vs page canvas. Each card is
          interactive. Prefer changing the track or thumb before greying the whole page.
        </p>
      </header>

      <div className="scc-grid">
        {DEMOS.map((demo) => (
          <OptionCard key={demo.id} demo={demo} />
        ))}
      </div>
    </div>
  );
}
