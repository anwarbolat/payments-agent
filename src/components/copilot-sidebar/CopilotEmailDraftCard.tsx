import { useEffect, useMemo, useState } from "react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import { SEND_INVOICE_EMAIL_LABEL } from "./constants";
import {
  buildInvoiceEmailDraft,
  findLatestInvoiceDocument,
  hasPendingEmailDraft,
} from "./invoiceEmailDraft";
import type { CopilotMessage } from "./types";

type CopilotEmailDraftCardProps = {
  messages: CopilotMessage[];
  onSend: (messageOverride?: string) => void;
};

export function CopilotEmailDraftCard({
  messages,
  onSend,
}: CopilotEmailDraftCardProps) {
  const invoiceDocument = findLatestInvoiceDocument(messages);
  const initialDraft = useMemo(
    () => (invoiceDocument ? buildInvoiceEmailDraft(invoiceDocument) : null),
    [invoiceDocument]
  );
  const [subject, setSubject] = useState(initialDraft?.subject ?? "");
  const [body, setBody] = useState(initialDraft?.body ?? "");

  useEffect(() => {
    if (initialDraft) {
      setSubject(initialDraft.subject);
      setBody(initialDraft.body);
    }
  }, [initialDraft]);

  if (!initialDraft) {
    return null;
  }

  const canSendEmail = hasPendingEmailDraft(messages);

  const handleSend = () => {
    if (!canSendEmail) {
      return;
    }
    onSend(SEND_INVOICE_EMAIL_LABEL);
  };

  return (
    <Box
      className="sage-copilot-email-draft"
      role="region"
      aria-label="Drafted invoice email"
      marginTop="12px"
    >
      <Box className="sage-copilot-email-draft__meta">
        <Typography variant="small" margin={0} className="sage-copilot-email-draft__meta-line">
          <Box as="span" className="sage-copilot-email-draft__meta-label">
            To
          </Box>
          {initialDraft.recipientEmail}
        </Typography>
      </Box>

      <Box className="sage-copilot-email-draft__subject">
        <Box as="span" className="sage-copilot-email-draft__field-label" id="invoice-email-subject-label">
          Subject
        </Box>
        {canSendEmail ? (
          <input
            className="sage-copilot-email-draft__subject-input"
            aria-labelledby="invoice-email-subject-label"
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
        {canSendEmail ? (
          <textarea
            className="sage-copilot-email-draft__body-input"
            aria-label="Email body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={7}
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
        <Link
          className="sage-copilot-email-draft__attachment-link"
          icon="attach"
          iconAlign="left"
          underline="always"
          ariaLabel={`Attachment ${initialDraft.attachmentName}`}
          onClick={(event) => event.preventDefault()}
        >
          {initialDraft.attachmentName}
        </Link>

        {canSendEmail ? (
          <ButtonNext
            variant="default"
            variantType="primary"
            size="small"
            onClick={handleSend}
            aria-label={SEND_INVOICE_EMAIL_LABEL}
            className="sage-copilot-email-draft__send"
          >
            {SEND_INVOICE_EMAIL_LABEL}
          </ButtonNext>
        ) : null}
      </Box>
    </Box>
  );
}
