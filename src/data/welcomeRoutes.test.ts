import { describe, expect, it } from "vitest";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import {
  isWelcomeFocusRoute,
  isWelcomeGettingStartedRoute,
  normalizeWelcomePathname,
  WELCOME_ROUTES,
} from "../pages/welcome/welcomeRoutes";

describe("welcomeRoutes", () => {
  it("treats /welcome/ as the company step for focus mode", () => {
    expect(normalizeWelcomePathname("/welcome/")).toBe("/welcome");
    expect(isWelcomeFocusRoute("/welcome/")).toBe(true);
    expect(isWelcomeFocusRoute("/welcome/setup/")).toBe(true);
    expect(isWelcomeGettingStartedRoute("/setup-guide/")).toBe(true);
    expect(isWelcomeGettingStartedRoute(PRODUCT_SHELL_ROUTES.setupGuide)).toBe(true);
    expect(isWelcomeFocusRoute("/setup-guide")).toBe(false);
    expect(WELCOME_ROUTES.gettingStarted).toBe("/setup-guide");
  });
});
