import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import type { NavigationMode } from "../../data/globalNavigation";
import UniversalSearch from "../universal-search/UniversalSearch";
import GlobalNavigationHeaderIdentity from "./GlobalNavigationHeaderIdentity";
import ProductGlobalCreateMenu from "./ProductGlobalCreateMenu";
import ProductNotificationsMenu from "./ProductNotificationsMenu";
import ProductHeaderAskCopilotButton from "./ProductHeaderAskCopilotButton";
import ProductHeaderHelpSupportButton from "./ProductHeaderHelpSupportButton";
import ProductProfileMenu from "./ProductProfileMenu";
import ShellIcon from "./ShellIcon";

// PROTOTYPE: Keep the direct Help and Support entry point available for later.
// Contact support from a Copilot article continues to open the support chat.
const SHOW_HELP_SUPPORT_ENTRY_POINT = false;

type ProductHeaderProps = {
  navId: string;
  navOpen: boolean;
  showNavToggle: boolean;
  onToggleNav: () => void;
  focusMode: boolean;
  showFocusToggle: boolean;
  onToggleFocus: () => void;
  navigationMode?: NavigationMode;
};

export default function ProductHeader({
  navId,
  navOpen,
  showNavToggle,
  onToggleNav,
  focusMode,
  showFocusToggle,
  onToggleFocus,
  navigationMode = "ai-accounting",
}: ProductHeaderProps) {
  const isGlobalNavigation = navigationMode === "global";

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

      {isGlobalNavigation ? <GlobalNavigationHeaderIdentity /> : null}

      <UniversalSearch />

      <div className="product-shell-header__actions">
        <ProductGlobalCreateMenu />
        <ProductHeaderAskCopilotButton />
        {SHOW_HELP_SUPPORT_ENTRY_POINT ? <ProductHeaderHelpSupportButton /> : null}
        <ProductNotificationsMenu />
        <ProductProfileMenu />
      </div>
    </header>
  );
}
