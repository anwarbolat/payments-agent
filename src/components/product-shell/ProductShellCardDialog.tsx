import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import Typography from "carbon-react/lib/components/typography";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import ShellIcon from "./ShellIcon";
import "./product-shell-card-dialog.css";

type ProductShellCardDialogProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Small centred card dialog — same shell pattern as Keyboard shortcuts.
 */
export default function ProductShellCardDialog({
  title,
  subtitle,
  onClose,
  footer,
  children,
}: ProductShellCardDialogProps) {
  const titleId = useId();
  const subtitleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  return createPortal(
    <TokensWrapper>
      <div className="product-shell-card-dialog__overlay" onClick={onClose}>
        <div
          ref={cardRef}
          className="product-shell-card-dialog__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={subtitle ? subtitleId : undefined}
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="product-shell-card-dialog__header">
            <div className="product-shell-card-dialog__heading">
              <Typography id={titleId} variant="h3" as="h3" mb={0}>
                {title}
              </Typography>
              {subtitle ? (
                <Typography id={subtitleId} variant="small" as="p" m={0}>
                  {subtitle}
                </Typography>
              ) : null}
            </div>
            <button
              type="button"
              className="product-shell-card-dialog__close"
              aria-label="Close"
              onClick={onClose}
            >
              <ShellIcon icon={IconX} size={18} />
            </button>
          </header>

          <div className="product-shell-card-dialog__body">{children}</div>

          {footer ? (
            <footer className="product-shell-card-dialog__footer">{footer}</footer>
          ) : null}
        </div>
      </div>
    </TokensWrapper>,
    document.body,
  );
}
