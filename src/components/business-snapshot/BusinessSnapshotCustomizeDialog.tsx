import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import { BUSINESS_SNAPSHOT_SECTIONS } from "../../data/businessSnapshotSections";
import { useBusinessSnapshotVisibility } from "../../hooks/useBusinessSnapshotVisibility";
import ShellIcon from "../product-shell/ShellIcon";

type BusinessSnapshotCustomizeDialogProps = {
  onClose: () => void;
};

export default function BusinessSnapshotCustomizeDialog({
  onClose,
}: BusinessSnapshotCustomizeDialogProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const switchIdPrefix = useId();
  const { visibility, setSectionVisible, restoreDefaults, visibleCount } =
    useBusinessSnapshotVisibility();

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
      <div className="business-snapshot-customize__overlay" onClick={onClose}>
        <div
          ref={cardRef}
          className="business-snapshot-customize__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="business-snapshot-customize-title"
          aria-describedby="business-snapshot-customize-hint"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="business-snapshot-customize__card-header">
            <div className="business-snapshot-customize__card-heading">
              <Typography id="business-snapshot-customize-title" variant="strong" as="h2" mb={0}>
                Customise snapshot
              </Typography>
              <Typography id="business-snapshot-customize-hint" variant="small" as="p" m={0}>
                Choose which areas to show.
              </Typography>
            </div>
            <button
              type="button"
              className="business-snapshot-customize__card-close"
              aria-label="Close"
              onClick={onClose}
            >
              <ShellIcon icon={IconX} size={18} />
            </button>
          </header>

          <ul className="business-snapshot-customize__list">
            {BUSINESS_SNAPSHOT_SECTIONS.map((section) => {
              const checked = visibility[section.id];
              const disableOff = checked && visibleCount <= 1;

              return (
                <li key={section.id} className="business-snapshot-customize__row">
                  <Switch
                    id={`${switchIdPrefix}-${section.id}`}
                    name={`business-snapshot-${section.id}`}
                    label={section.label}
                    labelInline
                    labelWidth={65}
                    size="small"
                    checked={checked}
                    disabled={disableOff}
                    onChange={(event) =>
                      setSectionVisible(section.id, event.target.checked)
                    }
                  />
                </li>
              );
            })}
          </ul>

          <footer className="business-snapshot-customize__card-footer">
            <button
              type="button"
              className="business-snapshot-customize__restore"
              onClick={restoreDefaults}
            >
              Restore defaults
            </button>
          </footer>
        </div>
      </div>
    </TokensWrapper>,
    document.body,
  );
}
