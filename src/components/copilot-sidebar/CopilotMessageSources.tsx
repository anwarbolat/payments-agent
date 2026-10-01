import { useId, type CSSProperties } from "react";
import Typography from "carbon-react/lib/components/typography";
import type { CompanyVerificationSource } from "../../data/companiesHouseData";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { getLogoKitUrl } from "../../utils/logoKit";

type CopilotMessageSourcesProps = {
  sources: CompanyVerificationSource[];
  /** When false, render a static chip with no menu (default true). */
  interactive?: boolean;
  /** When false, hide the stacked logo icons (default true). */
  showIcons?: boolean;
};

/**
 * Compact “N sources” chip (same visual language as VAT “N accounts”) that
 * opens a profile-menu-style preview of the external data providers used.
 */
export function CopilotMessageSources({
  sources,
  interactive = true,
  showIcons = true,
}: CopilotMessageSourcesProps) {
  const menuId = useId();
  const {
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();

  if (sources.length === 0) return null;

  const countLabel = `${sources.length} source${sources.length === 1 ? "" : "s"}`;
  const sourceNames = sources.map((source) => source.name).join(", ");

  const icons = (
    <span className="sage-copilot-sources__icons" aria-hidden="true">
      {sources.map((source) => (
        <span key={source.id} className="sage-copilot-sources__icon">
          <img
            className="sage-copilot-sources__logo"
            src={getLogoKitUrl(source.logoDomain) ?? undefined}
            alt=""
          />
        </span>
      ))}
    </span>
  );

  const count = (
    <Typography
      className="sage-copilot-sources__count"
      variant="small"
      as="span"
      m={0}
    >
      {countLabel}
    </Typography>
  );

  if (!interactive) {
    return (
      <div
        className="sage-copilot-sources sage-copilot-sources--static"
        aria-label={`${countLabel}: ${sourceNames}`}
      >
        {showIcons ? icons : null}
        {count}
      </div>
    );
  }

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    "sage-copilot-sources__menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="sage-copilot-sources">
      <button
        ref={triggerRef}
        type="button"
        className={`sage-copilot-sources__trigger${
          isMenuOpen ? " sage-copilot-sources__trigger--open" : ""
        }`}
        aria-label={`View ${countLabel}: ${sourceNames}`}
        aria-haspopup="dialog"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
      >
        {icons}
        {count}
      </button>

      {isMenuMounted ? (
        <div
          id={menuId}
          className={menuClassName}
          role="dialog"
          aria-label="External sources used for this match"
        >
          <ul className="product-shell-sidebar__org-menu-list" role="list">
            {sources.map((source, index) => (
              <li
                key={source.id}
                role="listitem"
                style={{ "--org-menu-item-delay": `${40 + index * 35}ms` } as CSSProperties}
              >
                {/* PROTOTYPE: informational only — sources are not navigable links. */}
                <div className="product-shell-sidebar__org-menu-item sage-copilot-sources__item">
                  <span className="sage-copilot-sources__item-logo-wrap" aria-hidden>
                    <img
                      className="sage-copilot-sources__item-logo"
                      src={getLogoKitUrl(source.logoDomain) ?? undefined}
                      alt=""
                    />
                  </span>
                  <span className="product-shell-sidebar__org-menu-label">
                    {source.name}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
