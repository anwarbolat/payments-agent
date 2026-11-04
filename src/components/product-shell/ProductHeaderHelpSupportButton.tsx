import { IconHelpCircle } from "@tabler/icons-react";
import ShellIcon from "./ShellIcon";

/** Opens the docked Help and Support workspace from the global header. */
export default function ProductHeaderHelpSupportButton() {
  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label="Help and Support"
      data-compact-label="Help and Support"
      onClick={() => window.dispatchEvent(new Event("sage:open-help-support"))}
    >
      <ShellIcon icon={IconHelpCircle} size={18} />
    </button>
  );
}
