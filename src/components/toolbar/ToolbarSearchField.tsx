import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconSearch } from "@tabler/icons-react";
import Search from "carbon-react/lib/components/search";
import ShellIcon from "../product-shell/ShellIcon";
import "./toolbar-search-field.css";

type ToolbarSearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  size?: "small" | "medium";
};

/** Always-visible Carbon Search with a Tabler search icon in the trigger slot. */
export default function ToolbarSearchField({
  value,
  onChange,
  ariaLabel = "Search",
  size = "small",
}: ToolbarSearchFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const [iconSlot, setIconSlot] = useState<HTMLElement | null>(null);

  const syncIconSlot = useCallback(() => {
    const searchButton = fieldRef.current?.querySelector<HTMLElement>(".search-button");
    if (!searchButton) {
      setIconSlot(null);
      return;
    }

    let slot = searchButton.querySelector<HTMLElement>("[data-role='toolbar-search-icon']");
    if (!slot) {
      slot = document.createElement("span");
      slot.dataset.role = "toolbar-search-icon";
      slot.className = "toolbar-search-field__button-icon";
      searchButton.prepend(slot);
    }

    setIconSlot((current) => (current === slot ? current : slot));
  }, []);

  useLayoutEffect(() => {
    syncIconSlot();
  }, [value, syncIconSlot]);

  return (
    <div
      className={[
        "toolbar-search-field",
        iconSlot ? "toolbar-search-field--has-custom-icon" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div ref={fieldRef} className="toolbar-search-field__field">
        <Search
          size={size}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={ariaLabel}
          mb={0}
          maxWidth="100%"
        />
        {iconSlot
          ? createPortal(<ShellIcon icon={IconSearch} size={16} />, iconSlot)
          : null}
      </div>
    </div>
  );
}
