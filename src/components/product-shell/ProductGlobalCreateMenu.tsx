import { useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconPlus } from "@tabler/icons-react";
import { GLOBAL_CREATE_MENU_ITEMS } from "../../data/globalCreateMenuData";
import { useGlobalCreateActions } from "../../hooks/useGlobalCreateActions";
import { formatShortcut, type ShortcutChord } from "../../utils/keyboardShortcuts";
import ShellIcon from "./ShellIcon";

function createMenuItemLabel(label: string, chord: ShortcutChord) {
  return (
    <span className="product-shell-global-create__item">
      <span className="product-shell-global-create__label">{label}</span>
      <span className="product-shell-global-create__shortcut">{formatShortcut(chord)}</span>
    </span>
  ) as unknown as string;
}

export default function ProductGlobalCreateMenu() {
  const { runCreateAction } = useGlobalCreateActions();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="product-shell-global-create">
      <ActionPopover
        aria-label="Create new"
        rightAlignMenu
        placement="bottom"
        onOpen={() => setIsMenuOpen(true)}
        onClose={() => setIsMenuOpen(false)}
        renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
          const {
            "aria-expanded": ariaExpanded,
            "aria-haspopup": ariaHasPopup,
            ...restAria
          } = ariaAttributes;

          return (
            <button
              type="button"
              className={`product-shell-header__icon-btn product-shell-global-create__trigger${
                isMenuOpen ? " product-shell-global-create__trigger--open" : ""
              }`}
              tabIndex={tabIndex}
              data-element={dataElement}
              aria-haspopup={ariaHasPopup as "true"}
              aria-expanded={ariaExpanded === "true"}
              {...restAria}
            >
              <ShellIcon icon={IconPlus} size={18} />
            </button>
          );
        }}
      >
        {GLOBAL_CREATE_MENU_ITEMS.map((item) => (
          <ActionPopoverItem key={item.id} onClick={() => runCreateAction(item.id)}>
            {createMenuItemLabel(item.label, item.shortcut)}
          </ActionPopoverItem>
        ))}
      </ActionPopover>
    </div>
  );
}
