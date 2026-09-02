import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";

/** Welcome onboarding wizard routes. */
export const WELCOME_ROUTES = {
  company: "/welcome",
  setup: "/welcome/setup",
  gettingStarted: PRODUCT_SHELL_ROUTES.setupGuide,
} as const;

/** Strip trailing slashes so `/welcome/` matches `/welcome`. */
export function normalizeWelcomePathname(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/** Routes that hide product nav and use focus mode (pages 1–2). */
export function isWelcomeFocusRoute(pathname: string): boolean {
  const normalized = normalizeWelcomePathname(pathname);
  return (
    normalized === WELCOME_ROUTES.company || normalized === WELCOME_ROUTES.setup
  );
}

export function isWelcomeGettingStartedRoute(pathname: string): boolean {
  return normalizeWelcomePathname(pathname) === WELCOME_ROUTES.gettingStarted;
}
