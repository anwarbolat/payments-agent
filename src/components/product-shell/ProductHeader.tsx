import {
  IconBell,
  IconHelpCircle,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import Portrait from "carbon-react/lib/components/portrait";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import UniversalSearch from "../universal-search/UniversalSearch";
import ShellIcon from "./ShellIcon";

type ProductHeaderProps = {
  navId: string;
  navOpen: boolean;
  showNavToggle: boolean;
  onToggleNav: () => void;
  focusMode: boolean;
  showFocusToggle: boolean;
  onToggleFocus: () => void;
};

export default function ProductHeader({
  navId,
  navOpen,
  showNavToggle,
  onToggleNav,
  focusMode,
  showFocusToggle,
  onToggleFocus,
}: ProductHeaderProps) {
  return (
    <header className="product-shell-header">
      {showNavToggle ? (
        <button
          type="button"
          className="product-shell-header__icon-btn product-shell-header__menu-btn"
          aria-label={navOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={navOpen}
          aria-controls={navId}
          onClick={onToggleNav}
        >
          <ShellIcon icon={navOpen ? IconX : IconMenu2} size={18} />
        </button>
      ) : null}

      {showFocusToggle ? (
        <button
          type="button"
          className="product-shell-header__icon-btn"
          aria-label={focusMode ? "Exit focus mode" : "Enter focus mode"}
          aria-pressed={focusMode}
          onClick={onToggleFocus}
        >
          <ShellIcon
            icon={focusMode ? IconLayoutSidebarLeftExpand : IconLayoutSidebarLeftCollapse}
            size={18}
          />
        </button>
      ) : null}

      <UniversalSearch />

      <div className="product-shell-header__actions">
        <button type="button" className="product-shell-header__icon-btn" aria-label="Help">
          <ShellIcon icon={IconHelpCircle} size={18} />
        </button>
        <button type="button" className="product-shell-header__icon-btn" aria-label="Notifications">
          <ShellIcon icon={IconBell} size={18} />
        </button>
        <button
          type="button"
          className="product-shell-header__avatar-btn"
          aria-label={`${PRODUCT_SHELL_USER.name} profile`}
        >
          <Portrait
            src={PRODUCT_SHELL_USER.avatarSrc}
            initials={PRODUCT_SHELL_USER.initials}
            alt={PRODUCT_SHELL_USER.name}
            size="S"
            shape="circle"
            variant="black"
          />
        </button>
      </div>
    </header>
  );
}
