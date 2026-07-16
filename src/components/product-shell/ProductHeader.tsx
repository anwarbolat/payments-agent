import { useEffect, useRef, useState } from "react";
import { Bell, CircleHelp, Menu, Search, X } from "lucide-react";
import Portrait from "carbon-react/lib/components/portrait";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import ShellIcon from "./ShellIcon";

function isModK(event: KeyboardEvent) {
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
}

type ProductHeaderProps = {
  navId: string;
  navOpen: boolean;
  showNavToggle: boolean;
  onToggleNav: () => void;
};

export default function ProductHeader({
  navId,
  navOpen,
  showNavToggle,
  onToggleNav,
}: ProductHeaderProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isModK(event)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const shortcutLabel =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.userAgent)
      ? "⌘K"
      : "Ctrl K";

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
          <ShellIcon icon={navOpen ? X : Menu} size={18} />
        </button>
      ) : null}

      <label className="product-shell-header__search">
        <span className="product-shell-header__kbd">{shortcutLabel}</span>
        <input
          ref={inputRef}
          className="product-shell-header__search-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for anything"
          aria-label="Search for anything"
        />
        <ShellIcon icon={Search} className="product-shell-header__search-icon" />
      </label>

      <div className="product-shell-header__actions">
        <button type="button" className="product-shell-header__icon-btn" aria-label="Help">
          <ShellIcon icon={CircleHelp} size={18} />
        </button>
        <button type="button" className="product-shell-header__icon-btn" aria-label="Notifications">
          <ShellIcon icon={Bell} size={18} />
        </button>
        <button
          type="button"
          className="product-shell-header__avatar-btn"
          aria-label={`${PRODUCT_SHELL_USER.name} profile`}
        >
          <Portrait initials={PRODUCT_SHELL_USER.initials} size="S" shape="circle" variant="black" />
        </button>
      </div>
    </header>
  );
}
