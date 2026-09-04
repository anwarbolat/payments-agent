import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";

type WelcomeActivityDialogProps = {
  open: boolean;
  onClose: () => void;
};

export default function WelcomeActivityDialog({ open, onClose }: WelcomeActivityDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return createPortal(
    <div className="welcome-activity-dialog" role="dialog" aria-modal="true" aria-labelledby="welcome-activity-title">
      <button className="welcome-activity-dialog__backdrop" type="button" aria-label="Close Agent activity" onClick={onClose} />
      <aside className="welcome-activity-dialog__surface">
        <header>
          <h2 id="welcome-activity-title">Agent activity</h2>
          <button ref={closeButtonRef} type="button" aria-label="Close Agent activity" onClick={onClose}>
            <ShellIcon icon={IconX} size={20} />
          </button>
        </header>
        <ol>
          <li><strong>Account created</strong><span>Your Sage account is ready.</span></li>
          <li><strong>Two-factor authentication enabled</strong><span>Your sign-in is protected.</span></li>
        </ol>
      </aside>
    </div>,
    document.body,
  );
}
