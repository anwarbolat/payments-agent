import { useId, useState } from "react";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown, IconUser } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { NewCustomerDraft } from "../../data/newCustomerFormData";
import "./copilot-customer-draft-card.css";

type CopilotCustomerDraftCardProps = {
  draft: NewCustomerDraft;
};

/** Inline Copilot summary of a customer draft — click the header to expand or collapse details. */
export function CopilotCustomerDraftCard({ draft }: CopilotCustomerDraftCardProps) {
  // Start collapsed so the chat shows a compact pod; click to reveal the draft fields.
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = useId();

  return (
    <div className={`sage-copilot-customer-draft${isExpanded ? " sage-copilot-customer-draft--expanded" : ""}`}>
      <button
        type="button"
        className="sage-copilot-customer-draft__header"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={() => setIsExpanded((open) => !open)}
      >
        <span className="sage-copilot-customer-draft__header-leading">
          <ShellIcon icon={IconUser} size={18} />
          <Typography variant="b" m={0}>
            Edited customer
          </Typography>
        </span>
        <span
          className={`sage-copilot-customer-draft__chevron${isExpanded ? " sage-copilot-customer-draft__chevron--expanded" : ""}`}
          aria-hidden="true"
        >
          <ShellIcon icon={IconChevronDown} size={18} />
        </span>
      </button>

      {isExpanded ? (
        <div id={panelId} className="sage-copilot-customer-draft__body">
          <ul className="sage-copilot-customer-draft__list">
            <li className="sage-copilot-customer-draft__row">
              <span className="sage-copilot-customer-draft__bullet" aria-hidden="true" />
              <span>
                <strong>First name:</strong> {draft.firstName}
              </span>
            </li>
            <li className="sage-copilot-customer-draft__row">
              <span className="sage-copilot-customer-draft__bullet" aria-hidden="true" />
              <span>
                <strong>Last name:</strong> {draft.lastName}
              </span>
            </li>
          </ul>

          <div className="sage-copilot-customer-draft__section">
            <Typography variant="b" m={0}>
              Address
            </Typography>
          </div>

          <ul className="sage-copilot-customer-draft__list sage-copilot-customer-draft__list--nested">
            {draft.addressDisplayLines.map((line, index) => (
              <li key={`${line}-${index}`} className="sage-copilot-customer-draft__row">
                <span className="sage-copilot-customer-draft__bullet" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
