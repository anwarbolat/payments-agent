import type { Icon } from "@tabler/icons-react";
import { useId, useState } from "react";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import "./copilot-form-draft-pod.css";

export type CopilotFormDraftRow = {
  label: string;
  value: string;
};

export type CopilotFormDraftSection = {
  title: string;
  lines: string[];
};

type CopilotFormDraftPodProps = {
  title: string;
  icon: Icon;
  rows: CopilotFormDraftRow[];
  sections?: CopilotFormDraftSection[];
};

/** Expandable Copilot pod summarising prefilled form fields (customer, invoice, etc.). */
export function CopilotFormDraftPod({ title, icon, rows, sections = [] }: CopilotFormDraftPodProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = useId();
  const hasDetails = rows.length > 0 || sections.some((section) => section.lines.length > 0);

  return (
    <div
      className={`sage-copilot-form-draft${isExpanded ? " sage-copilot-form-draft--expanded" : ""}`}
    >
      <button
        type="button"
        className="sage-copilot-form-draft__header"
        aria-expanded={isExpanded}
        aria-controls={hasDetails ? panelId : undefined}
        onClick={() => {
          if (hasDetails) {
            setIsExpanded((open) => !open);
          }
        }}
        disabled={!hasDetails}
      >
        <span className="sage-copilot-form-draft__header-leading">
          <ShellIcon icon={icon} size={18} />
          <Typography variant="b" m={0}>
            {title}
          </Typography>
        </span>
        {hasDetails ? (
          <span
            className={`sage-copilot-form-draft__chevron${isExpanded ? " sage-copilot-form-draft__chevron--expanded" : ""}`}
            aria-hidden="true"
          >
            <ShellIcon icon={IconChevronDown} size={18} />
          </span>
        ) : null}
      </button>

      {isExpanded && hasDetails ? (
        <div id={panelId} className="sage-copilot-form-draft__body">
          {rows.length > 0 ? (
            <ul className="sage-copilot-form-draft__list">
              {rows.map((row) => (
                <li key={row.label} className="sage-copilot-form-draft__row">
                  <span className="sage-copilot-form-draft__bullet" aria-hidden="true" />
                  <span>
                    <strong>{row.label}:</strong> {row.value}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {sections.map((section) =>
            section.lines.length > 0 ? (
              <div key={section.title}>
                <div className="sage-copilot-form-draft__section">
                  <strong>{section.title}</strong>
                </div>
                <ul className="sage-copilot-form-draft__list sage-copilot-form-draft__list--nested">
                  {section.lines.map((line, index) => (
                    <li key={`${line}-${index}`} className="sage-copilot-form-draft__row">
                      <span className="sage-copilot-form-draft__bullet" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
}
