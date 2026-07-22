/** Tweak these to adjust the launch splash feel. */
export const SPLASH_HOLD_MS = 900;
export const SPLASH_FADE_MS = 520;
export const APP_ENTER_MS = 640;

declare global {
  interface Window {
    __sageSplashStart?: number;
  }
}

/**
 * Crossfades the #sage-splash overlay into the app:
 * S softens out while #root fades in underneath.
 * Splash markup lives in index.html so it paints before React boots.
 *
 * Note: We only animate opacity on #root (not transform) so Carbon
 * position:fixed chrome stays viewport-relative.
 */
export function dismissSageSplash(): void {
  const splash = document.getElementById("sage-splash");
  const root = document.getElementById("root");

  const revealApp = () => {
    root?.classList.add("sage-app-ready");
  };

  if (!splash) {
    revealApp();
    return;
  }

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduceMotion) {
    revealApp();
    splash.remove();
    return;
  }

  const startedAt = window.__sageSplashStart ?? performance.now();
  const elapsed = performance.now() - startedAt;
  const remainingHold = Math.max(0, SPLASH_HOLD_MS - elapsed);

  const beginCrossfade = () => {
    // Match CSS custom properties so JS timeouts stay in sync if you tweak HTML.
    splash.style.setProperty("--sage-splash-fade", `${SPLASH_FADE_MS}ms`);
    document.documentElement.style.setProperty(
      "--sage-app-enter",
      `${APP_ENTER_MS}ms`,
    );

    // Start both at once — splash lifts as the UI arrives underneath.
    revealApp();
    splash.classList.add("is-fading");

    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      splash.remove();
    };

    splash.addEventListener("transitionend", (event) => {
      if (event.target === splash && event.propertyName === "opacity") {
        remove();
      }
    });
    window.setTimeout(remove, SPLASH_FADE_MS + 80);
  };

  if (remainingHold === 0) {
    beginCrossfade();
  } else {
    window.setTimeout(beginCrossfade, remainingHold);
  }

  // Failsafe: never leave the app invisible if something interrupts the sequence.
  window.setTimeout(() => {
    revealApp();
    document.getElementById("sage-splash")?.remove();
  }, SPLASH_HOLD_MS + SPLASH_FADE_MS + 1500);
}
