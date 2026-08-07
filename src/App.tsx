import { lazy, Suspense, useState, type ReactNode } from "react";
import { useLocation, useNavigate, Routes, Route, Navigate } from "react-router-dom";
import Box from "carbon-react/lib/components/box";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import GlobalNav from "./components/GlobalNav";
import ProductShellLayout from "./components/product-shell/ProductShellLayout";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import RouteFallback from "./components/RouteFallback";
import { SidebarContext } from "./context/SidebarContext";
import type { CopilotChatScenario, SidebarMode } from "./context/SidebarContext";
import useDocumentTitle from "./hooks/useDocumentTitle";
import { PRODUCT_SHELL_ROUTES } from "./data/productShellNav";

const CopilotSidebars = lazy(async () => {
  const module = await import("./components/copilot-sidebar");
  return { default: module.CopilotSidebars };
});

const CarbonComponentsPage = lazy(() => import("./pages/CarbonComponentsPage"));
const ExamplePage1 = lazy(() => import("./pages/ExamplePage1"));
const ExamplePage2 = lazy(() => import("./pages/ExamplePage2"));
const ExamplePage3 = lazy(() => import("./pages/ExamplePage3"));
const ExamplePage4 = lazy(() => import("./pages/ExamplePage4"));
const ExamplePage5 = lazy(() => import("./pages/ExamplePage5"));
const ChatDrivenActionsPage = lazy(() => import("./pages/chat-driven-actions/ChatDrivenActionsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const VendorsPage = lazy(() => import("./pages/spend/VendorsPage"));
const SpendPlaceholderPage = lazy(() => import("./pages/spend/SpendPlaceholderPage"));
const TaxCompliancePage = lazy(() => import("./pages/spend/TaxCompliancePage"));
const TaxCompliancePlaceholderPage = lazy(
  () => import("./pages/spend/TaxCompliancePlaceholderPage"),
);
const VatOverviewPage = lazy(() => import("./pages/spend/VatOverviewPage"));
const VatPage = lazy(() => import("./pages/spend/VatPage"));
const SetupGuidePage = lazy(() => import("./pages/spend/SetupGuidePage"));
const InsightsPage = lazy(() => import("./pages/spend/InsightsPage"));
const PulsePage = lazy(() => import("./pages/spend/PulsePage"));
const HomePage = lazy(() => import("./pages/spend/home/HomePage"));
import BusinessFeed from "./pages/spend/BusinessFeed";
const BillsPage = lazy(() => import("./pages/spend/BillsPage"));
const InvoicesPage = lazy(() => import("./pages/spend/InvoicesPage"));
const InvoiceDetailPage = lazy(() => import("./pages/spend/InvoiceDetailPage"));
const BankAccountPage = lazy(() => import("./pages/spend/BankAccountPage"));
const BankAccountsPage = lazy(() => import("./pages/spend/BankAccountsPage"));
const SettingsPage = lazy(() => import("./pages/settings/SettingsPage"));
const ConnectionsPage = lazy(() => import("./pages/settings/ConnectionsPage"));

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

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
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
            <Route index element={<BusinessFeed />} />
            <Route
              path="home"
              element={
                <LazyPage>
                  <HomePage />
                </LazyPage>
              }
            />
            <Route
              path="setup-guide"
              element={
                <LazyPage>
                  <SetupGuidePage />
                </LazyPage>
              }
            />
            <Route path="business-feed" element={<Navigate to="/" replace />} />
            <Route
              path="insights"
              element={
                <LazyPage>
                  <InsightsPage />
                </LazyPage>
              }
            />
            <Route
              path="pulse"
              element={
                <LazyPage>
                  <PulsePage />
                </LazyPage>
              }
            />
            <Route path="settings">
              <Route index element={<Navigate to="/settings/preferences" replace />} />
              <Route
                path="connections"
                element={
                  <LazyPage>
                    <ConnectionsPage />
                  </LazyPage>
                }
              />
              <Route
                path="connected-apps"
                element={<Navigate to="/settings/connections" replace />}
              />
              <Route
                path=":section"
                element={
                  <LazyPage>
                    <SettingsPage />
                  </LazyPage>
                }
              />
            </Route>
            <Route path="spend">
              <Route index element={<Navigate to={ROUTES.home} replace />} />
              <Route path="home" element={<Navigate to={ROUTES.home} replace />} />
              <Route path="business-feed" element={<Navigate to="/" replace />} />
              <Route
                path="banking"
                element={
                  <LazyPage>
                    <BankAccountsPage />
                  </LazyPage>
                }
              />
              <Route
                path="banking/:accountId"
                element={
                  <LazyPage>
                    <BankAccountPage />
                  </LazyPage>
                }
              />
              <Route
                path="customers"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="invoices/:invoiceId"
                element={
                  <LazyPage>
                    <InvoiceDetailPage />
                  </LazyPage>
                }
              />
              <Route
                path="invoices"
                element={
                  <LazyPage>
                    <InvoicesPage />
                  </LazyPage>
                }
              />
              <Route
                path="expenses"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="bills"
                element={
                  <LazyPage>
                    <BillsPage />
                  </LazyPage>
                }
              />
              <Route
                path="suppliers"
                element={
                  <LazyPage>
                    <VendorsPage />
                  </LazyPage>
                }
              />
              <Route
                path="employees"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="pay-runs"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="leave"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="pensions"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="reports"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route path="vat">
                <Route
                  index
                  element={
                    <LazyPage>
                      <VatOverviewPage />
                    </LazyPage>
                  }
                />
                <Route
                  path="2026-q2"
                  element={
                    <LazyPage>
                      <VatPage />
                    </LazyPage>
                  }
                />
              </Route>
              <Route path="tax">
                <Route
                  index
                  element={
                    <LazyPage>
                      <TaxCompliancePage />
                    </LazyPage>
                  }
                />
                <Route
                  path="income-tax"
                  element={
                    <LazyPage>
                      <TaxCompliancePlaceholderPage />
                    </LazyPage>
                  }
                />
                <Route
                  path="cis"
                  element={
                    <LazyPage>
                      <TaxCompliancePlaceholderPage />
                    </LazyPage>
                  }
                />
              </Route>
              <Route
                path="settings"
                element={
                  <LazyPage>
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route path="ask-sage" element={<Navigate to="/" replace />} />
              {/* Legacy paths */}
              <Route
                path="tax-compliance"
                element={<Navigate to="/spend/tax" replace />}
              />
              <Route
                path="tax-compliance/income-tax"
                element={<Navigate to="/spend/tax/income-tax" replace />}
              />
              <Route
                path="tax-compliance/cis"
                element={<Navigate to="/spend/tax/cis" replace />}
              />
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
                    <LazyPage>
                      <RouteErrorBoundary>
                        <CarbonComponentsPage />
                      </RouteErrorBoundary>
                    </LazyPage>
                  }
                />
                <Route
                  path={ROUTES.chatDrivenActions}
                  element={
                    <LazyPage>
                      <ChatDrivenActionsPage />
                    </LazyPage>
                  }
                />
                <Route
                  path={ROUTES.choicePicker}
                  element={
                    <LazyPage>
                      <ExamplePage1 />
                    </LazyPage>
                  }
                />
                <Route
                  path="/example-page-1"
                  element={
                    <LazyPage>
                      <ExamplePage1 />
                    </LazyPage>
                  }
                />
                <Route
                  path="/example-page-2"
                  element={
                    <LazyPage>
                      <ExamplePage2 />
                    </LazyPage>
                  }
                />
                <Route
                  path="/example-page-3"
                  element={
                    <LazyPage>
                      <ExamplePage3 />
                    </LazyPage>
                  }
                />
                <Route
                  path="/example-page-4"
                  element={
                    <LazyPage>
                      <ExamplePage4 />
                    </LazyPage>
                  }
                />
                <Route
                  path="/example-page-5"
                  element={
                    <LazyPage>
                      <ExamplePage5 />
                    </LazyPage>
                  }
                />
                <Route
                  path="*"
                  element={
                    <LazyPage>
                      <NotFoundPage />
                    </LazyPage>
                  }
                />
              </Routes>
            </Box>
          </Box>
          <Suspense fallback={null}>
            <CopilotSidebars />
          </Suspense>
        </Box>
      )}
    </SidebarContext.Provider>
  );
}
