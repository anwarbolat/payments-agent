import { useId, useState } from "react";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown, IconUser } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import {
  newCustomerDraftHasAddress,
  type NewCustomerDraft,
} from "../../data/newCustomerFormData";
import "./copilot-customer-draft-card.css";

type CopilotCustomerDraftCardProps = {
  draft: NewCustomerDraft;
};

type DraftRow = {
  label: string;
  value: string;
};

/** Inline Copilot summary of a customer draft — click the header to expand or collapse details. */
export function CopilotCustomerDraftCard({ draft }: CopilotCustomerDraftCardProps) {
  // Start collapsed so the chat shows a compact pod; click to reveal the draft fields.
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = useId();
  const hasAddress = newCustomerDraftHasAddress(draft);

  const overviewRows: DraftRow[] = [
    draft.firstName ? { label: "First name", value: draft.firstName } : null,
    draft.lastName ? { label: "Last name", value: draft.lastName } : null,
    draft.email ? { label: "Email", value: draft.email } : null,
    draft.phoneNumber ? { label: "Phone", value: draft.phoneNumber } : null,
  ].filter((row): row is DraftRow => row != null);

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
            Created customer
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
          {overviewRows.length > 0 ? (
            <ul className="sage-copilot-customer-draft__list">
              {overviewRows.map((row) => (
                <li key={row.label} className="sage-copilot-customer-draft__row">
                  <span className="sage-copilot-customer-draft__bullet" aria-hidden="true" />
                  <span>
                    <strong>{row.label}:</strong> {row.value}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {hasAddress ? (
            <>
              <div className="sage-copilot-customer-draft__section">
                <strong>Address</strong>
              </div>

              <ul className="sage-copilot-customer-draft__list sage-copilot-customer-draft__list--nested">
                {draft.addressDisplayLines.map((line, index) => (
                  <li key={`${line}-${index}`} className="sage-copilot-customer-draft__row">
                    <span className="sage-copilot-customer-draft__bullet" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
