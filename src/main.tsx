import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CarbonProvider from "carbon-react/lib/components/carbon-provider";
import GlobalStyle from "carbon-react/lib/style/global-style";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import "carbon-react/lib/style/fonts.css";
import "./fonts.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CarbonProvider>
      <GlobalStyle />
      <TokensWrapper>
        <App />
      </TokensWrapper>
    </CarbonProvider>
  </StrictMode>
)
