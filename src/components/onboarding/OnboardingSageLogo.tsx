import type { KeyboardEvent } from "react";

type OnboardingSageLogoProps = {
  onDoubleClickShortcut?: () => void;
  onShortcutKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

export default function OnboardingSageLogo({
  onDoubleClickShortcut,
  onShortcutKeyDown,
}: OnboardingSageLogoProps) {
  const logo = (
    <img className="onboarding-shell__logo" src="/sage-logo.svg" alt="Sage" />
  );

  if (onDoubleClickShortcut) {
    return (
      <button
        className="onboarding-shell__logo-button"
        type="button"
        aria-label="Open welcome page shortcut"
        onDoubleClick={onDoubleClickShortcut}
        onKeyDown={onShortcutKeyDown}
      >
        {logo}
      </button>
    );
  }

  return <div className="onboarding-shell__logo-mark">{logo}</div>;
}
