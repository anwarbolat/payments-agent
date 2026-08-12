import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import CarbonProvider from "carbon-react/lib/components/carbon-provider";
import GlobalStyle from "carbon-react/lib/style/global-style";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import "carbon-react/lib/style/fonts.css";
import "./fonts.css";
import "./index.css";
import { UIFork } from "uifork";
import App from "./App";
import UIForkBusinessFeedRegistration from "./components/uifork/UIForkBusinessFeedRegistration";
import { dismissSageSplash } from "./utils/dismissSageSplash";
import { migrateUiforkLocalStorage } from "./utils/migrateUiforkLocalStorage";

/** Local dev always; deployed previews when VITE_ENABLE_UIFORK=true (.env.production). */
const showUIFork =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_UIFORK === "true";

// Repair legacy uifork keys before React mounts ForkedComponent.
migrateUiforkLocalStorage();

// Register a minimal service worker in production so the app is installable.
// No offline caching — install eligibility only.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Install still works without a SW on many browsers; fail quietly.
    });
  });
}

// NOTE: Keep StrictMode disabled here.
// Carbon overlay components (e.g. Sidebar/Dialog/Confirm/ActionPopover)
// fail to mount correctly in this playground when StrictMode is enabled.
createRoot(document.getElementById('root')!).render(
  <CarbonProvider>
    <GlobalStyle />
    <TokensWrapper>
      <BrowserRouter>
        <App />
        {showUIFork ? (
          <>
            <UIForkBusinessFeedRegistration />
            <UIFork />
          </>
        ) : null}
      </BrowserRouter>
    </TokensWrapper>
  </CarbonProvider>
);

// Brand splash: soft S exit crossfades into the app fading in.
dismissSageSplash();
