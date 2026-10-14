import { lazy, Suspense, useState, type ReactNode } from "react";
import { useLocation, useNavigate, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Box from "carbon-react/lib/components/box";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import GlobalNav from "./components/GlobalNav";
import ProductShellLayout from "./components/product-shell/ProductShellLayout";
import { WelcomeWizardProvider } from "./pages/welcome/WelcomeWizardContext";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import RouteFallback from "./components/RouteFallback";
import { SidebarContext } from "./context/SidebarContext";
import { BankTransactionsProvider } from "./context/BankTransactionsContext";
import type { CopilotChatScenario, SidebarMode } from "./context/SidebarContext";
import useDocumentTitle from "./hooks/useDocumentTitle";
import { PRODUCT_SHELL_ROUTES } from "./data/productShellNav";
import { InvoiceWorkspaceProvider } from "./components/invoices/InvoiceWorkspaceContext";
import { GET_STARTED_ROUTE, hasDemoSession } from "./utils/demoAuthSession";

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
const StatusControlContrastPage = lazy(
  () => import("./pages/status-control-contrast/StatusControlContrastPage"),
);
const ChatDrivenActionsPage = lazy(() => import("./pages/chat-driven-actions/ChatDrivenActionsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const SpendPlaceholderPage = lazy(() => import("./pages/spend/SpendPlaceholderPage"));
const TaxCompliancePage = lazy(() => import("./pages/spend/TaxCompliancePage"));
const CisPage = lazy(() => import("./pages/spend/CisPage"));
const VatOverviewPage = lazy(() => import("./pages/spend/VatOverviewPage"));
const VatPage = lazy(() => import("./pages/spend/VatPage"));
const SetupGuidePage = lazy(() => import("./pages/spend/SetupGuidePage"));
const InsightsPage = lazy(() => import("./pages/spend/InsightsPage"));
const ActivityPage = lazy(() => import("./pages/spend/ActivityPage"));
const BusinessFeedFullPage = lazy(() => import("./pages/spend/BusinessFeedFullPage"));
const BusinessFeedTaskPage = lazy(() => import("./pages/spend/BusinessFeedTaskPage"));
const AgentsPage = lazy(() => import("./pages/agents/AgentsPage"));
const PulsePage = lazy(() => import("./pages/spend/PulsePage"));
const HomePage = lazy(() => import("./pages/spend/home/HomePage"));
import ProductHome from "./pages/spend/ProductHome";
const BillsPage = lazy(() => import("./pages/spend/BillsPage"));
const InvoicesPage = lazy(() => import("./pages/spend/InvoicesPage"));
const CustomersPage = lazy(() => import("./pages/spend/CustomersPage"));
const NewCustomerPage = lazy(() => import("./pages/spend/customers/NewCustomerPage"));
const CustomerDetailPage = lazy(() => import("./pages/spend/customers/detail/CustomerDetailPage"));
const CustomerActivityPage = lazy(() => import("./pages/spend/customers/detail/CustomerActivityPage"));
const NewInvoicePage = lazy(() => import("./pages/spend/invoices/NewInvoicePage"));
const ExpensesPage = lazy(() => import("./pages/spend/ExpensesPage"));
const SuppliersPage = lazy(() => import("./pages/spend/SuppliersPage"));
const EmployeesPage = lazy(() => import("./pages/spend/EmployeesPage"));
const PayRunsPage = lazy(() => import("./pages/payroll/PayRunsPage"));
const PayslipsPage = lazy(() => import("./pages/payroll/PayslipsPage"));
const PensionsPage = lazy(() => import("./pages/payroll/PensionsPage"));
const PayePage = lazy(() => import("./pages/payroll/PayePage"));
const PayrollReportsPage = lazy(() => import("./pages/payroll/PayrollReportsPage"));
const TimeOffPage = lazy(() => import("./pages/hr/TimeOffPage"));
const TimesheetsPage = lazy(() => import("./pages/hr/TimesheetsPage"));
const RecruitmentPage = lazy(() => import("./pages/hr/RecruitmentPage"));
const PerformancePage = lazy(() => import("./pages/hr/PerformancePage"));
const HrDocumentsPage = lazy(() => import("./pages/hr/HrDocumentsPage"));
const InvoiceDetailPage = lazy(() => import("./pages/spend/InvoiceDetailPage"));
const RecurringInvoicesPage = lazy(() => import("./pages/spend/RecurringInvoicesPage"));
const BankAccountPage = lazy(() => import("./pages/spend/BankAccountPage"));
const BankTransactionsRoute = lazy(() => import("./pages/spend/BankTransactionsRoute"));
const BankAccountsManagementPage = lazy(
  () => import("./pages/spend/BankAccountsManagementPage"),
);
const SettingsPage = lazy(() => import("./pages/settings/SettingsPage"));
const NavigationSettingsPage = lazy(() => import("./pages/settings/NavigationSettingsPage"));
const SettingsIndexRoute = lazy(() => import("./pages/settings/SettingsIndexRoute"));
const BankAccountsSettingsPage = lazy(() => import("./pages/settings/BankAccountsSettingsPage"));
const ConnectorsPage = lazy(() => import("./pages/connectors/ConnectorsPage"));
const AccountantToolPlaceholderPage = lazy(
  () => import("./pages/accountant/AccountantToolPlaceholderPage"),
);
const PeriodReviewPage = lazy(() => import("./pages/accountant/PeriodReviewPage"));
const ClientsPage = lazy(() => import("./pages/accountant/ClientsPage"));
const GetStartedPage = lazy(() => import("./pages/get-started/GetStartedPage"));
const WelcomeWizardRoutes = lazy(() => import("./pages/welcome/WelcomeWizardRoutes"));
const WelcomeWizardProviderLayout = lazy(
  () => import("./pages/welcome/WelcomeWizardProviderLayout"),
);
const WelcomeCompanyPage = lazy(() => import("./pages/welcome/WelcomeCompanyPage"));
const WelcomeSetupPage = lazy(() => import("./pages/welcome/WelcomeSetupPage"));

export const ROUTES = {
  home: PRODUCT_SHELL_ROUTES.home,
  carbonComponents: "/carbon-components",
  choicePicker: "/choice-picker",
  chatDrivenActions: "/chat-driven-actions",
  statusControlContrast: "/status-control-contrast",
  getStarted: GET_STARTED_ROUTE,
  welcome: "/welcome",
  spendVendors: PRODUCT_SHELL_ROUTES.suppliers,
  example: (n: 1 | 2 | 3 | 4 | 5) => `/example-page-${n}`,
} as const;

/**
 * Map obsolete `/spend/*` bookmarks onto the current IA paths.
 * Prefer PRODUCT_SHELL_ROUTES for new links — this only covers legacy URLs.
 */
const SPEND_LEGACY_REDIRECTS: Record<string, string> = {
  "/spend": PRODUCT_SHELL_ROUTES.home,
  "/spend/home": PRODUCT_SHELL_ROUTES.home,
  "/spend/ask-sage": PRODUCT_SHELL_ROUTES.home,
  "/spend/business-feed": PRODUCT_SHELL_ROUTES.home,
  "/spend/manage-spend": PRODUCT_SHELL_ROUTES.home,
  "/spend/travel": PRODUCT_SHELL_ROUTES.home,
  "/spend/insights": PRODUCT_SHELL_ROUTES.insights,
  "/spend/vendors": PRODUCT_SHELL_ROUTES.suppliers,
  "/spend/bill-pay": PRODUCT_SHELL_ROUTES.bills,
  "/spend/accounting": PRODUCT_SHELL_ROUTES.reports,
  "/spend/financial-accounts": PRODUCT_SHELL_ROUTES.banking,
  "/spend/company": PRODUCT_SHELL_ROUTES.settings,
  "/spend/business": PRODUCT_SHELL_ROUTES.settings,
  "/spend/policy": PRODUCT_SHELL_ROUTES.settings,
  "/spend/settings": PRODUCT_SHELL_ROUTES.settings,
};

function SpendLegacyRedirect() {
  const { pathname, search } = useLocation();
  const mapped = SPEND_LEGACY_REDIRECTS[pathname];
  if (mapped) {
    return <Navigate to={`${mapped}${search}`} replace />;
  }

  // Strip the obsolete `/spend` segment and normalise the retired banking slug.
  const strippedPath = pathname.replace(/^\/spend/, "") || PRODUCT_SHELL_ROUTES.home;
  const nextPath = strippedPath.replace(
    /^\/banking(?=\/|$)/,
    PRODUCT_SHELL_ROUTES.banking,
  );
  return <Navigate to={`${nextPath}${search}`} replace />;
}

function BankingLegacyRedirect() {
  const { pathname, search } = useLocation();
  const nextPath = pathname.replace(
    /^\/banking(?=\/|$)/,
    PRODUCT_SHELL_ROUTES.banking,
  );
  return <Navigate to={`${nextPath}${search}`} replace />;
}

function isDesignPlaygroundRoute(pathname: string) {
  return (
    pathname === ROUTES.carbonComponents ||
    pathname === ROUTES.choicePicker ||
    pathname === ROUTES.chatDrivenActions ||
    pathname === ROUTES.statusControlContrast ||
    pathname.startsWith("/example-page-")
  );
}

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}

function InvoiceWorkspaceLayout() {
  return (
    <InvoiceWorkspaceProvider>
      <Outlet />
    </InvoiceWorkspaceProvider>
  );
}

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isPlayground = isDesignPlaygroundRoute(pathname);
  const isGetStarted = pathname === ROUTES.getStarted;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(null);
  const [chatScenario, setChatScenario] = useState<CopilotChatScenario | null>(null);

  // Keep the browser tab title aligned with the current page heading.
  useDocumentTitle();

  return (
    <BankTransactionsProvider>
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
      {isGetStarted ? (
        <Routes>
          <Route
            path={ROUTES.getStarted}
            element={
              hasDemoSession() ? (
                <Navigate to={ROUTES.home} replace />
              ) : (
                <LazyPage>
                  <RouteErrorBoundary>
                    <GetStartedPage />
                  </RouteErrorBoundary>
                </LazyPage>
              )
            }
          />
        </Routes>
      ) : !isPlayground ? (
        <Routes>
          <Route
            element={
              <WelcomeWizardProvider>
                <ProductShellLayout />
              </WelcomeWizardProvider>
            }
          >
            <Route index element={<ProductHome />} />
            <Route
              element={
                <LazyPage>
                  <WelcomeWizardProviderLayout />
                </LazyPage>
              }
            >
              <Route
                path="welcome"
                element={
                  <LazyPage>
                    <WelcomeWizardRoutes />
                  </LazyPage>
                }
              >
                <Route
                  index
                  element={
                    <LazyPage>
                      <WelcomeCompanyPage />
                    </LazyPage>
                  }
                />
                <Route
                  path="setup"
                  element={
                    <LazyPage>
                      <WelcomeSetupPage />
                    </LazyPage>
                  }
                />
                <Route
                  path="getting-started"
                  element={<Navigate to={PRODUCT_SHELL_ROUTES.setupGuide} replace />}
                />
              </Route>
              <Route
                path="setup-guide"
                element={
                  <LazyPage>
                    <RouteErrorBoundary>
                      <SetupGuidePage />
                    </RouteErrorBoundary>
                  </LazyPage>
                }
              />
            </Route>
            <Route
              path="home"
              element={
                <LazyPage>
                  <HomePage />
                </LazyPage>
              }
            />
            <Route path="business-feed" element={<Navigate to="/" replace />} />
            <Route
              path="feed"
              element={
                <LazyPage>
                  <RouteErrorBoundary>
                    <BusinessFeedFullPage />
                  </RouteErrorBoundary>
                </LazyPage>
              }
            />
            <Route
              path="feed/tasks/:taskId"
              element={
                <LazyPage>
                  <RouteErrorBoundary>
                    <BusinessFeedTaskPage />
                  </RouteErrorBoundary>
                </LazyPage>
              }
            />
            <Route path="client-feed" element={<Navigate to="/feed" replace />} />
            <Route
              path="activity"
              element={
                <LazyPage>
                  <ActivityPage />
                </LazyPage>
              }
            />
            <Route
              path="agents"
              element={
                <LazyPage>
                  <AgentsPage />
                </LazyPage>
              }
            />
            <Route
              path="goals"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route
              path="connectors"
              element={
                <LazyPage>
                  <RouteErrorBoundary>
                    <ConnectorsPage />
                  </RouteErrorBoundary>
                </LazyPage>
              }
            />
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
              <Route
                index
                element={
                  <LazyPage>
                    <SettingsIndexRoute />
                  </LazyPage>
                }
              />
              <Route
                path="connections"
                element={<Navigate to="/settings/bank-accounts" replace />}
              />
              <Route
                path="navigation"
                element={
                  <LazyPage>
                    <NavigationSettingsPage />
                  </LazyPage>
                }
              />
              <Route
                path="keyboard-shortcuts"
                element={
                  <LazyPage>
                    <SettingsPage />
                  </LazyPage>
                }
              />
              <Route
                path="bank-accounts"
                element={
                  <LazyPage>
                    <BankAccountsSettingsPage />
                  </LazyPage>
                }
              />
              <Route
                path="copilot-automations"
                element={
                  <LazyPage>
                    <SettingsPage />
                  </LazyPage>
                }
              />
              <Route
                path="banking-rules"
                element={
                  <LazyPage>
                    <SettingsPage />
                  </LazyPage>
                }
              />
              <Route
                path="invoicing"
                element={
                  <LazyPage>
                    <SettingsPage />
                  </LazyPage>
                }
              />
              <Route
                path="connectors"
                element={<Navigate to={PRODUCT_SHELL_ROUTES.connectors} replace />}
              />
              <Route
                path="connected-apps"
                element={<Navigate to="/settings/bank-accounts" replace />}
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
            <Route
              path="bank"
              element={<Navigate to={PRODUCT_SHELL_ROUTES.bankTransactions} replace />}
            />
            <Route
              path="bank/accounts"
              element={
                <LazyPage>
                  <BankAccountsManagementPage />
                </LazyPage>
              }
            />
            <Route
              path="bank/transactions"
              element={
                <LazyPage>
                  <BankTransactionsRoute />
                </LazyPage>
              }
            />
            <Route
              path="bank/transactions/:accountId"
              element={
                <LazyPage>
                  <BankAccountPage />
                </LazyPage>
              }
            />
            <Route
              path="bank-accounts"
              element={<Navigate to={PRODUCT_SHELL_ROUTES.bankAccounts} replace />}
            />
            <Route
              path="transactions"
              element={<Navigate to={PRODUCT_SHELL_ROUTES.bankTransactions} replace />}
            />
            {/* Destinations for prototype persona nav items with no page of their own. */}
            <Route path="payment-links" element={<Navigate to="/payments" replace />} />
            <Route
              path="quotes"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route
              path="payments"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route
              path="products-and-services"
              element={<Navigate to="/items/products" replace />}
            />
            <Route
              path="items/products"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route
              path="items/services"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route path="purchases" element={<Navigate to="/purchases/drafts" replace />} />
            <Route
              path="purchases/drafts"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route
              path="purchases/credit-notes"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route path="contacts" element={<Navigate to="/customers" replace />} />
            <Route
              path="contacts/charities"
              element={
                <LazyPage>
                  <SpendPlaceholderPage />
                </LazyPage>
              }
            />
            <Route
              path="bank/:accountId"
              element={
                <LazyPage>
                  <BankAccountPage />
                </LazyPage>
              }
            />
            <Route path="banking/*" element={<BankingLegacyRedirect />} />
            <Route
              path="customers/new"
              element={
                <LazyPage>
                  <NewCustomerPage />
                </LazyPage>
              }
            />
            <Route
              path="customers/:customerId/activity"
              element={
                <LazyPage>
                  <CustomerActivityPage />
                </LazyPage>
              }
            />
            <Route
              path="customers/:customerId"
              element={
                <LazyPage>
                  <CustomerDetailPage />
                </LazyPage>
              }
            />
            <Route
              path="customers"
              element={
                <LazyPage>
                  <CustomersPage />
                </LazyPage>
              }
            />
            <Route
              path="clients"
              element={
                <LazyPage>
                  <ClientsPage />
                </LazyPage>
              }
            />
            <Route element={<InvoiceWorkspaceLayout />}>
              <Route
                path="invoices/new"
                element={
                  <LazyPage>
                    <NewInvoicePage />
                  </LazyPage>
                }
              />
              <Route
                path="invoices/recurring"
                element={
                  <LazyPage>
                    <RecurringInvoicesPage />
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
            </Route>
            <Route
              path="expenses"
              element={
                <LazyPage>
                  <ExpensesPage />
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
                  <SuppliersPage />
                </LazyPage>
              }
            />
            <Route
              path="employees"
              element={
                <LazyPage>
                  <EmployeesPage />
                </LazyPage>
              }
            />
            <Route
              path="pay-runs"
              element={
                <LazyPage>
                  <PayRunsPage />
                </LazyPage>
              }
            />
            <Route
              path="payslips"
              element={
                <LazyPage>
                  <PayslipsPage />
                </LazyPage>
              }
            />
            <Route
              path="leave"
              element={
                <LazyPage>
                  <TimeOffPage />
                </LazyPage>
              }
            />
            <Route
              path="pensions"
              element={
                <LazyPage>
                  <PensionsPage />
                </LazyPage>
              }
            />
            <Route
              path="paye"
              element={
                <LazyPage>
                  <PayePage />
                </LazyPage>
              }
            />
            <Route
              path="timesheets"
              element={
                <LazyPage>
                  <TimesheetsPage />
                </LazyPage>
              }
            />
            <Route
              path="recruitment"
              element={
                <LazyPage>
                  <RecruitmentPage />
                </LazyPage>
              }
            />
            <Route
              path="performance"
              element={
                <LazyPage>
                  <PerformancePage />
                </LazyPage>
              }
            />
            <Route path="payroll">
              <Route
                path="reports"
                element={
                  <LazyPage>
                    <PayrollReportsPage />
                  </LazyPage>
                }
              />
            </Route>
            <Route path="hr">
              <Route
                path="documents"
                element={
                  <LazyPage>
                    <HrDocumentsPage />
                  </LazyPage>
                }
              />
            </Route>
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
                    <SpendPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="cis"
                element={
                  <LazyPage>
                    <CisPage />
                  </LazyPage>
                }
              />
            </Route>
            <Route path="tax-compliance" element={<Navigate to="/tax" replace />} />
            <Route
              path="tax-compliance/income-tax"
              element={<Navigate to="/tax/income-tax" replace />}
            />
            <Route
              path="tax-compliance/cis"
              element={<Navigate to="/tax/cis" replace />}
            />
            <Route path="accountant">
              <Route
                path="close-books"
                element={
                  <LazyPage>
                    <AccountantToolPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="batch-transactions"
                element={
                  <LazyPage>
                    <AccountantToolPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="chart-of-accounts"
                element={
                  <LazyPage>
                    <AccountantToolPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="reconcile"
                element={
                  <LazyPage>
                    <PeriodReviewPage />
                  </LazyPage>
                }
              />
              <Route
                path="reports"
                element={
                  <LazyPage>
                    <AccountantToolPlaceholderPage />
                  </LazyPage>
                }
              />
              <Route
                path="year-end"
                element={
                  <LazyPage>
                    <AccountantToolPlaceholderPage />
                  </LazyPage>
                }
              />
            </Route>
            {/* Obsolete `/spend/*` URLs → current IA paths */}
            <Route path="spend/*" element={<SpendLegacyRedirect />} />
            <Route path="spend" element={<SpendLegacyRedirect />} />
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
                <VerticalMenuItem
                  title="Status contrast"
                  iconType="page"
                  active={pathname === ROUTES.statusControlContrast}
                  onClick={() => navigate(ROUTES.statusControlContrast)}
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
                  path={ROUTES.statusControlContrast}
                  element={
                    <LazyPage>
                      <RouteErrorBoundary>
                        <StatusControlContrastPage />
                      </RouteErrorBoundary>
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
    </BankTransactionsProvider>
  );
}
