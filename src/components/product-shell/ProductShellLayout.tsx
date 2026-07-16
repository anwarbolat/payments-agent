import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { AskSageCopilotProvider } from "./AskSageCopilotContext";
import {
  COPILOT_NAV_ANIM_MS,
  type CopilotNavMotion,
} from "./copilotNavMotion";
import ProductHeader from "./ProductHeader";
import ProductSidebar from "./ProductSidebar";
import "./product-shell.css";

const MOBILE_NAV_QUERY = "(max-width: 900px)";

/**
 * Full-app shell with compact left navigation density,
 * built with Sage tokens, Lucide icons, and Carbon Portrait.
 *
 * Desktop: persistent left nav. ≤900px: off-canvas drawer.
 * Ask Sage Copilot: drills into the same left nav; product header is hidden.
 */
export default function ProductShellLayout() {
  const { pathname } = useLocation();
  const navId = useId();
  const isAskSage = pathname === PRODUCT_SHELL_ROUTES.askSage;
  const wasAskSageRef = useRef(isAskSage);
  const [navMotion, setNavMotion] = useState<CopilotNavMotion>("idle");
  const [navOpen, setNavOpen] = useState(false);
  const [isMobileNav, setIsMobileNav] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_NAV_QUERY).matches : false,
  );

  const closeNav = useCallback(() => setNavOpen(false), []);
  const toggleNav = useCallback(() => setNavOpen((open) => !open), []);

  useEffect(() => {
    if (wasAskSageRef.current === isAskSage) return;

    setNavMotion(isAskSage ? "to-copilot" : "to-product");
    wasAskSageRef.current = isAskSage;

    const timer = window.setTimeout(() => setNavMotion("idle"), COPILOT_NAV_ANIM_MS);
    return () => window.clearTimeout(timer);
  }, [isAskSage]);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_NAV_QUERY);
    const onChange = () => {
      setIsMobileNav(media.matches);
      if (!media.matches) setNavOpen(false);
    };

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // Close the drawer after navigating on small screens.
  useEffect(() => {
    closeNav();
  }, [pathname, closeNav]);

  useEffect(() => {
    if (!navOpen || !isMobileNav) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeNav();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [navOpen, isMobileNav, closeNav]);

  const shellClassName = [
    "product-shell",
    navOpen ? "product-shell--nav-open" : "",
    isAskSage ? "product-shell--ask-sage" : "",
    navMotion === "to-copilot" ? "product-shell--to-copilot" : "",
    navMotion === "to-product" ? "product-shell--to-product" : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Keep the product header mounted briefly so it can fade during nav handoff.
  const showHeader = !isAskSage || navMotion === "to-copilot";

  return (
    <AskSageCopilotProvider active={isAskSage}>
      <div
        className={shellClassName}
        data-theme="dark"
        style={{ "--copilot-nav-dur": `${COPILOT_NAV_ANIM_MS}ms` } as CSSProperties}
      >
        {isMobileNav && navOpen ? (
          <button
            type="button"
            className="product-shell__backdrop"
            aria-label="Close navigation"
            onClick={closeNav}
          />
        ) : null}

        <ProductSidebar id={navId} inert={isMobileNav && !navOpen} navMotion={navMotion} />

        <div className="product-shell__column">
          {showHeader ? (
            <ProductHeader
              navId={navId}
              navOpen={navOpen}
              showNavToggle={isMobileNav}
              onToggleNav={toggleNav}
            />
          ) : null}
          <main className={`product-shell__main${isAskSage ? " product-shell__main--ask-sage" : ""}`}>
            <Outlet
              context={{
                isMobileNav,
                navOpen,
                navId,
                onToggleNav: toggleNav,
                navMotion,
              }}
            />
          </main>
        </div>
      </div>
    </AskSageCopilotProvider>
  );
}
