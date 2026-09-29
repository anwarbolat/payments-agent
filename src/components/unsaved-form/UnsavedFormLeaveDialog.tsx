import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import ShellIcon from "../product-shell/ShellIcon";
import "../../pages/settings/keyboard-shortcuts.css";
import "./unsaved-form-leave.css";

export type UnsavedFormLeaveDialogProps = {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
};

/**
 * Reusable stay-or-leave dialog for any create/edit form with unsaved data.
 * Same simplified portal shell as Share an idea / keyboard shortcuts.
 */
export default function UnsavedFormLeaveDialog({
  open,
  onStay,
  onDiscard,
}: UnsavedFormLeaveDialogProps) {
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

  return createPortal(
    <TokensWrapper>
      <div className="keyboard-shortcuts__overlay" onClick={onStay}>
        <div
          ref={cardRef}
          className="keyboard-shortcuts__card unsaved-form-leave-dialog__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-form-leave-dialog-title"
          aria-describedby="unsaved-form-leave-dialog-description"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="keyboard-shortcuts__card-header">
            <div className="keyboard-shortcuts__card-heading">
              <Typography id="unsaved-form-leave-dialog-title" variant="h3" as="h2" mb={0}>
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

          <div className="unsaved-form-leave-dialog__body">
            <Typography id="unsaved-form-leave-dialog-description" variant="p" as="p" m={0}>
              You have unsaved changes. Stay on this page to keep editing, or discard your changes
              and leave.
            </Typography>
          </div>

          <footer className="keyboard-shortcuts__card-footer">
            <ButtonNext variantType="secondary" size="medium" onClick={onDiscard}>
              Discard changes
            </ButtonNext>
            <ButtonNext variantType="primary" size="medium" onClick={onStay}>
              Stay on this page
            </ButtonNext>
          </footer>
        </div>
      </div>
    </TokensWrapper>,
    document.body,
  );
}
