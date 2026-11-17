import { IconHelpCircle } from "@tabler/icons-react";
import ShellIcon from "./ShellIcon";

/** Opens Sage Assistant from the shared global header. */
export default function ProductHeaderHelpSupportButton() {
  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label="Help"
      data-compact-label="Help"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent("sage:open-help-support", {
            detail: { view: "chat", connectToAgent: false },
          }),
        )
      }
    >
      <ShellIcon icon={IconHelpCircle} size={18} />
    </button>
  );
}
