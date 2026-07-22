import { useState } from "react";
import { useLocation, useNavigate, Routes, Route, Navigate } from "react-router-dom";
import Box from "carbon-react/lib/components/box";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import GlobalNav from "./components/GlobalNav";
import ProductShellLayout from "./components/product-shell/ProductShellLayout";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import { CopilotSidebars } from "./components/copilot-sidebar";
import { SidebarContext } from "./context/SidebarContext";
import type { CopilotChatScenario, SidebarMode } from "./context/SidebarContext";
import useDocumentTitle from "./hooks/useDocumentTitle";
import { PRODUCT_SHELL_ROUTES } from "./data/productShellNav";
import CarbonComponentsPage from "./pages/CarbonComponentsPage";
import ExamplePage1 from "./pages/ExamplePage1";
import ExamplePage2 from "./pages/ExamplePage2";
import ExamplePage3 from "./pages/ExamplePage3";
import ExamplePage4 from "./pages/ExamplePage4";
import ExamplePage5 from "./pages/ExamplePage5";
import ChatDrivenActionsPage from "./pages/chat-driven-actions/ChatDrivenActionsPage";
import NotFoundPage from "./pages/NotFoundPage";
import VendorsPage from "./pages/spend/VendorsPage";
import SpendPlaceholderPage from "./pages/spend/SpendPlaceholderPage";
import SetupGuidePage from "./pages/spend/SetupGuidePage";
import InsightsPage from "./pages/spend/InsightsPage";
import PulsePage from "./pages/spend/PulsePage";
import AskSageCopilotPage from "./pages/spend/AskSageCopilotPage";
import BillsPage from "./pages/spend/BillsPage";
import InvoicesPage from "./pages/spend/InvoicesPage";
import InvoiceDetailPage from "./pages/spend/InvoiceDetailPage";
import BankAccountPage from "./pages/spend/BankAccountPage";
import BankAccountsPage from "./pages/spend/BankAccountsPage";
import SettingsPage from "./pages/settings/SettingsPage";
import ConnectionsPage from "./pages/settings/ConnectionsPage";

export const ROUTES = {
  home: PRODUCT_SHELL_ROUTES.home,
  carbonComponents: "/carbon-components",
  choicePicker: "/choice-picker",
  chatDrivenActions: "/chat-driven-actions",
  spend: "/spend",
  spendVendors: PRODUCT_SHELL_ROUTES.suppliers,
  example: (n: 1 | 2 | 3 | 4 | 5) => `/example-page-${n}`,
} as const;

function isDesignPlaygroundRoute(pathname: string) {
  return (
    pathname === ROUTES.carbonComponents ||
    pathname === ROUTES.choicePicker ||
    pathname === ROUTES.chatDrivenActions ||
    pathname.startsWith("/example-page-")
  );
}

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isPlayground = isDesignPlaygroundRoute(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(null);
  const [chatScenario, setChatScenario] = useState<CopilotChatScenario | null>(null);

  // Keep the browser tab title aligned with the current page heading.
  useDocumentTitle();

  return (
    <SidebarContext.Provider
      value={{
        open: sidebarOpen,
        setOpen: setSidebarOpen,
        sidebarMode,
        setSidebarMode,
        chatScenario,
        setChatScenario,
      }}
    >
      {!isPlayground ? (
        <Routes>
          <Route element={<ProductShellLayout />}>
            <Route index element={<AskSageCopilotPage />} />
            <Route path="setup-guide" element={<SetupGuidePage />} />
            <Route path="business-feed" element={<Navigate to="/" replace />} />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="pulse" element={<PulsePage />} />
            <Route path="settings">
              <Route index element={<Navigate to="/settings/preferences" replace />} />
              <Route path="connections" element={<ConnectionsPage />} />
              <Route
                path="connected-apps"
                element={<Navigate to="/settings/connections" replace />}
              />
              <Route path=":section" element={<SettingsPage />} />
            </Route>
            <Route path="spend">
              <Route index element={<Navigate to={ROUTES.home} replace />} />
              <Route path="home" element={<Navigate to={ROUTES.home} replace />} />
              <Route path="business-feed" element={<Navigate to="/" replace />} />
              <Route path="banking" element={<BankAccountsPage />} />
              <Route path="banking/:accountId" element={<BankAccountPage />} />
              <Route path="customers" element={<SpendPlaceholderPage />} />
              <Route path="invoices/:invoiceId" element={<InvoiceDetailPage />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="expenses" element={<SpendPlaceholderPage />} />
              <Route path="bills" element={<BillsPage />} />
              <Route path="suppliers" element={<VendorsPage />} />
              <Route path="employees" element={<SpendPlaceholderPage />} />
              <Route path="pay-runs" element={<SpendPlaceholderPage />} />
              <Route path="leave" element={<SpendPlaceholderPage />} />
              <Route path="pensions" element={<SpendPlaceholderPage />} />
              <Route path="reports" element={<SpendPlaceholderPage />} />
              <Route path="vat" element={<SpendPlaceholderPage />} />
              <Route path="settings" element={<SpendPlaceholderPage />} />
              <Route path="ask-sage" element={<Navigate to="/" replace />} />
              {/* Legacy paths */}
              <Route path="vendors" element={<Navigate to="../suppliers" replace />} />
              <Route path="bill-pay" element={<Navigate to="../bills" replace />} />
              <Route path="insights" element={<Navigate to="/insights" replace />} />
              <Route path="accounting" element={<Navigate to="../reports" replace />} />
              <Route path="financial-accounts" element={<Navigate to="../banking" replace />} />
              <Route path="company" element={<Navigate to="../settings" replace />} />
              <Route path="business" element={<Navigate to="../settings" replace />} />
              <Route path="manage-spend" element={<Navigate to={ROUTES.home} replace />} />
              <Route path="travel" element={<Navigate to={ROUTES.home} replace />} />
              <Route path="policy" element={<Navigate to="../settings" replace />} />
              <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
            </Route>
            <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
          </Route>
        </Routes>
      ) : (
        <Box display="flex" flexDirection="column" minHeight="100vh">
          <GlobalNav />
          <Box display="flex" flex={1} className="appBody">
            <Box className="sidebarWrapper">
              <VerticalMenu aria-label="Site navigation" width="300px" height="100%">
                <VerticalMenuItem
                  title="Home"
                  iconType="home"
                  active={false}
                  onClick={() => navigate(ROUTES.home)}
                />
                <VerticalMenuItem
                  title="Carbon components"
                  iconType="boxed_shapes"
                  active={pathname === ROUTES.carbonComponents}
                  onClick={() => navigate(ROUTES.carbonComponents)}
                />
                <VerticalMenuItem
                  title="Chat-driven actions"
                  iconType="message"
                  active={pathname === ROUTES.chatDrivenActions}
                  onClick={() => navigate(ROUTES.chatDrivenActions)}
                />
                <VerticalMenuItem
                  title="Quick Pick UI"
                  iconType="page"
                  active={
                    pathname === ROUTES.choicePicker || pathname === ROUTES.example(1)
                  }
                  onClick={() => navigate(ROUTES.choicePicker)}
                />
                <VerticalMenuItem
                  title="Example page 2"
                  iconType="page"
                  active={pathname === ROUTES.example(2)}
                  onClick={() => navigate(ROUTES.example(2))}
                />
                <VerticalMenuItem
                  title="Example page 3"
                  iconType="page"
                  active={pathname === ROUTES.example(3)}
                  onClick={() => navigate(ROUTES.example(3))}
                />
                <VerticalMenuItem
                  title="Example page 4"
                  iconType="page"
                  active={pathname === ROUTES.example(4)}
                  onClick={() => navigate(ROUTES.example(4))}
                />
                <VerticalMenuItem
                  title="Example page 5"
                  iconType="page"
                  active={pathname === ROUTES.example(5)}
                  onClick={() => navigate(ROUTES.example(5))}
                />
              </VerticalMenu>
            </Box>
            <Box as="main" flex={1} className="mainContent">
              <Routes>
                <Route
                  path={ROUTES.carbonComponents}
                  element={
                    <RouteErrorBoundary>
                      <CarbonComponentsPage />
                    </RouteErrorBoundary>
                  }
                />
                <Route path={ROUTES.chatDrivenActions} element={<ChatDrivenActionsPage />} />
                <Route path={ROUTES.choicePicker} element={<ExamplePage1 />} />
                <Route path="/example-page-1" element={<ExamplePage1 />} />
                <Route path="/example-page-2" element={<ExamplePage2 />} />
                <Route path="/example-page-3" element={<ExamplePage3 />} />
                <Route path="/example-page-4" element={<ExamplePage4 />} />
                <Route path="/example-page-5" element={<ExamplePage5 />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Box>
          </Box>
          <CopilotSidebars variant="v3" />
        </Box>
      )}
    </SidebarContext.Provider>
  );
}
