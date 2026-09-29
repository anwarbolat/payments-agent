import { IconUser } from "@tabler/icons-react";
import {
  newCustomerDraftHasAddress,
  type NewCustomerDraft,
} from "../../data/newCustomerFormData";
import { CopilotFormDraftPod, type CopilotFormDraftRow } from "./CopilotFormDraftPod";

type CopilotCustomerDraftCardProps = {
  draft: NewCustomerDraft;
};

/** Inline Copilot summary of a customer draft — same expandable pod as invoice create. */
export function CopilotCustomerDraftCard({ draft }: CopilotCustomerDraftCardProps) {
  const hasAddress = newCustomerDraftHasAddress(draft);

  const rows: CopilotFormDraftRow[] = [
    draft.firstName ? { label: "First name", value: draft.firstName } : null,
    draft.lastName ? { label: "Last name", value: draft.lastName } : null,
    draft.email ? { label: "Email", value: draft.email } : null,
    draft.phoneNumber ? { label: "Phone", value: draft.phoneNumber } : null,
  ].filter((row): row is CopilotFormDraftRow => row != null);

  const sections = hasAddress
    ? [{ title: "Address", lines: draft.addressDisplayLines }]
    : [];

  return (
    <CopilotFormDraftPod
      title="Edited customer"
      icon={IconUser}
      rows={rows}
      sections={sections}
    />
  );
}
