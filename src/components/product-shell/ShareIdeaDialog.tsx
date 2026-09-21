import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Link from "carbon-react/lib/components/link";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import {
  SHARE_IDEA_HELP_CENTRE_URL,
  SHARE_IDEA_MAX_CHARACTERS,
  SHARE_IDEA_VOTE_URL,
} from "../../data/shareIdeaData";
import ShellIcon from "./ShellIcon";
import "../../pages/settings/keyboard-shortcuts.css";
import "./share-idea-dialog.css";

type ShareIdeaDialogProps = {
  open: boolean;
  onClose: () => void;
};

/** Flat nav feedback form — same simple portal dialog as keyboard shortcut recording. */
export default function ShareIdeaDialog({ open, onClose }: ShareIdeaDialogProps) {
  const fieldId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const [idea, setIdea] = useState("");
  const [mayContact, setMayContact] = useState(true);

  useEffect(() => {
    if (!open) {
      setIdea("");
      setMayContact(true);
      return;
    }

    cardRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, onClose]);

  if (!open) return null;

  const trimmedIdea = idea.trim();
  const canSend = trimmedIdea.length > 0;

  const handleSend = () => {
    if (!canSend) return;
    onClose();
  };

  return createPortal(
    <TokensWrapper>
      <div className="keyboard-shortcuts__overlay" onClick={onClose}>
        <div
          ref={cardRef}
          className="keyboard-shortcuts__card share-idea-dialog__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-idea-dialog-title"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="keyboard-shortcuts__card-header">
            <div className="keyboard-shortcuts__card-heading">
              <Typography id="share-idea-dialog-title" variant="h3" as="h2" mb={0}>
                Share an idea
              </Typography>
            </div>
            <button
              type="button"
              className="keyboard-shortcuts__card-close"
              aria-label="Close"
              onClick={onClose}
            >
              <ShellIcon icon={IconX} size={18} />
            </button>
          </header>

          <div className="share-idea-dialog__body">
            <div className="share-idea-dialog__intro">
              <Typography variant="p" as="p" m={0}>
                For help,{" "}
                <Link href={SHARE_IDEA_HELP_CENTRE_URL} target="_blank" rel="noopener noreferrer">
                  visit the Help centre
                </Link>{" "}
                (opens in a new tab).
              </Typography>
              <Typography variant="p" as="p" m={0}>
                This form is not monitored for support.
              </Typography>
            </div>

            <Textarea
              id={fieldId}
              label="Tell us about your idea"
              inputHint={`${SHARE_IDEA_MAX_CHARACTERS.toLocaleString("en-GB")} characters maximum`}
              value={idea}
              rows={6}
              characterLimit={SHARE_IDEA_MAX_CHARACTERS}
              expandable={false}
              onChange={(event) => setIdea(event.target.value)}
            />

            <Checkbox
              id={`${fieldId}-contact`}
              name="share-idea-contact"
              label="Yes, you may contact me to discuss my idea"
              checked={mayContact}
              onChange={() => setMayContact((current) => !current)}
            />

            <Link
              className="share-idea-dialog__vote-link"
              href={SHARE_IDEA_VOTE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Vote on ideas we&apos;re considering now (opens in a new tab)
            </Link>
          </div>

          <footer className="keyboard-shortcuts__card-footer">
            <ButtonNext variantType="secondary" size="medium" onClick={onClose}>
              Cancel
            </ButtonNext>
            <ButtonNext variantType="primary" size="medium" disabled={!canSend} onClick={handleSend}>
              Send idea
            </ButtonNext>
          </footer>
        </div>
      </div>
    </TokensWrapper>,
    document.body,
  );
}
