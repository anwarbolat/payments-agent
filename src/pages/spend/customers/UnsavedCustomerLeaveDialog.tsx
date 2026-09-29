import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import ShellIcon from "../../../components/product-shell/ShellIcon";
import "../../../pages/settings/keyboard-shortcuts.css";
import "./new-customer.css";

type UnsavedCustomerLeaveDialogProps = {
  open: boolean;
  customerName: string;
  onStay: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

/**
 * Same simplified portal dialog as Share an idea / keyboard shortcuts —
 * lighter than Carbon Dialog for this quick stay-or-leave choice.
 */
export default function UnsavedCustomerLeaveDialog({
  open,
  customerName,
  onStay,
  onDiscard,
  onSave,
}: UnsavedCustomerLeaveDialogProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    cardRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onStay();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, onStay]);

  if (!open) return null;

  const who = customerName || "This customer";

  return createPortal(
    <TokensWrapper>
      <div className="keyboard-shortcuts__overlay" onClick={onStay}>
        <div
          ref={cardRef}
          className="keyboard-shortcuts__card new-customer-leave-dialog__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-customer-leave-dialog-title"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="keyboard-shortcuts__card-header">
            <div className="keyboard-shortcuts__card-heading">
              <Typography id="new-customer-leave-dialog-title" variant="h3" as="h2" mb={0}>
                Stay on this page?
              </Typography>
            </div>
            <button
              type="button"
              className="keyboard-shortcuts__card-close"
              aria-label="Stay on this page"
              onClick={onStay}
            >
              <ShellIcon icon={IconX} size={18} />
            </button>
          </header>

          <div className="new-customer-leave-dialog__body">
            <Typography variant="p" as="p" m={0}>
              {who} hasn&apos;t been saved yet. Stay on this page to keep editing, or save the
              customer before you continue.
            </Typography>
          </div>

          <footer className="keyboard-shortcuts__card-footer">
            <ButtonNext variantType="secondary" size="medium" onClick={onDiscard}>
              Discard
            </ButtonNext>
            <ButtonNext variantType="primary" size="medium" onClick={onSave}>
              Save customer
            </ButtonNext>
          </footer>
        </div>
      </div>
    </TokensWrapper>,
    document.body,
  );
}
