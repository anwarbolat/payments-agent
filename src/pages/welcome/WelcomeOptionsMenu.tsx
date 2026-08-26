import { useId } from "react";
import { IconDots } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";

type WelcomeOptionsMenuProps = {
  backgroundAnimationEnabled: boolean;
  onBackgroundAnimationChange: (enabled: boolean) => void;
};

export default function WelcomeOptionsMenu({
  backgroundAnimationEnabled,
  onBackgroundAnimationChange,
}: WelcomeOptionsMenuProps) {
  const panelId = useId();
  const labelId = useId();
  const {
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();
  const panelClassName = [
    "welcome-options-menu",
    menuMotion === "open" ? "welcome-options-menu--open" : "",
    menuMotion === "closing" ? "welcome-options-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="welcome-options">
      <button
        ref={triggerRef}
        type="button"
        className="welcome-page__options-trigger"
        aria-label="More options"
        aria-haspopup="dialog"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? panelId : undefined}
        onClick={toggleMenu}
      >
        <ShellIcon icon={IconDots} size={20} />
      </button>

      {isMenuMounted ? (
        <div
          id={panelId}
          className={panelClassName}
          role="dialog"
          aria-label="Welcome page options"
        >
          <span id={labelId} className="welcome-options-menu__label">
            Background animation
          </span>
          <div
            className={`welcome-options-menu__toggle welcome-options-menu__toggle--${
              backgroundAnimationEnabled ? "on" : "off"
            }`}
            role="group"
            aria-labelledby={labelId}
          >
            <button
              type="button"
              aria-pressed={!backgroundAnimationEnabled}
              onClick={() => onBackgroundAnimationChange(false)}
            >
              Off
            </button>
            <button
              type="button"
              aria-pressed={backgroundAnimationEnabled}
              onClick={() => onBackgroundAnimationChange(true)}
            >
              On
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
