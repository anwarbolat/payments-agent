import { useId, useMemo, useState } from "react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import Link from "carbon-react/lib/components/link";
import { SAVE_PAYMENT_REMINDER_TEMPLATE_LABEL, SEND_INVOICE_EMAIL_LABEL } from "./constants";
import {
  findPendingEmailDraft,
  hasPendingEmailDraft,
} from "./invoiceEmailDraft";
import type { CopilotMessage, CopilotSendOptions } from "./types";

type CopilotEmailDraftCardProps = {
  messages: CopilotMessage[];
  messageIndex: number;
  onSend: (messageOverride?: string, sendOptions?: CopilotSendOptions) => void;
};

export function CopilotEmailDraftCard({
  messages,
  messageIndex,
  onSend,
}: CopilotEmailDraftCardProps) {
  const subjectLabelId = useId();
  const initialDraft = useMemo(
    () => findPendingEmailDraft(messages.slice(0, messageIndex + 1)),
    [messages, messageIndex]
  );
  const [subject, setSubject] = useState(initialDraft?.subject ?? "");
  const [body, setBody] = useState(initialDraft?.body ?? "");

  if (!initialDraft) {
    return null;
  }

  const isLatestDraft = !messages.slice(messageIndex + 1).some(
    (message) => message.role === "assistant" && message.workflowStepId === "email-invoice-draft",
  );
  const canEdit = isLatestDraft && hasPendingEmailDraft(messages);
  const isTemplate = initialDraft.kind === "template";
  const actionLabel = isTemplate ? SAVE_PAYMENT_REMINDER_TEMPLATE_LABEL : SEND_INVOICE_EMAIL_LABEL;
  const attachmentNames = isTemplate ? [] : initialDraft.attachmentNames ?? [initialDraft.attachmentName];

  const handleAction = () => {
    if (!canEdit) {
      return;
    }

    onSend(actionLabel, {
      emailDraft: {
        ...initialDraft,
        subject,
        body,
      },
    });
  };

  return (
    <section
      className="sage-copilot-email-draft"
      aria-label={isTemplate ? "Payment reminder template" : "Drafted email"}
    >
      {!isTemplate ? <Box className="sage-copilot-email-draft__meta">
        <Typography variant="small" margin={0} className="sage-copilot-email-draft__meta-line">
          <Box as="span" className="sage-copilot-email-draft__meta-label">
            To
          </Box>
          {initialDraft.recipientEmail}
        </Typography>
      </Box> : null}

      <Box className="sage-copilot-email-draft__subject">
        <Box as="span" className="sage-copilot-email-draft__field-label" id={subjectLabelId}>
          Subject
        </Box>
        {canEdit ? (
          <input
            className="sage-copilot-email-draft__subject-input"
            aria-labelledby={subjectLabelId}
            type="text"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        ) : (
          <Typography variant="small" margin={0} className="sage-copilot-email-draft__readonly-value">
            {subject}
          </Typography>
        )}
      </Box>

      <Box className="sage-copilot-email-draft__body">
        {canEdit ? (
          <textarea
            className="sage-copilot-email-draft__body-input"
            aria-label="Email body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={9}
          />
        ) : (
          <Typography variant="p" margin={0} className="sage-copilot-email-draft__readonly-body">
            {body}
          </Typography>
        )}
      </Box>

      <Box
        className="sage-copilot-email-draft__footer"
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
      >
        {!isTemplate ? <Box
          className="sage-copilot-email-draft__attachments"
          display="flex"
          alignItems="center"
          flexWrap="wrap"
        >
          <Icon
            type="attach"
            size="small"
            aria-hidden={true}
            className="sage-copilot-email-draft__attachment-icon"
          />
          {attachmentNames.map((attachmentName, index) => (
            <span key={attachmentName} className="sage-copilot-email-draft__attachment-item">
              {index > 0 ? (
                <span className="sage-copilot-email-draft__attachment-separator" aria-hidden>
                  ,{" "}
                </span>
              ) : null}
              <Link
                className="sage-copilot-email-draft__attachment-link"
                underline="always"
                ariaLabel={`Attachment ${attachmentName}`}
                onClick={(event) => event.preventDefault()}
              >
                {attachmentName}
              </Link>
            </span>
          ))}
        </Box> : null}

        {canEdit ? (
          <ButtonNext
            variant="default"
            variantType="primary"
            size="small"
            onClick={handleAction}
            aria-label={actionLabel}
            className="sage-copilot-email-draft__send"
          >
            {actionLabel}
          </ButtonNext>
        ) : null}
      </Box>
    </section>
  );
}
