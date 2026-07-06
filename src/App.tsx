import { useState } from "react";
import { useLocation, useNavigate, Routes, Route } from "react-router-dom";
import Box from "carbon-react/lib/components/box";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import AgentHubSidebar from "./components/agent-hub/AgentHubSidebar";
import GlobalNav from "./components/GlobalNav";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import { CopilotSidebars } from "./components/copilot-sidebar";
import { SidebarContext } from "./context/SidebarContext";
import type { CopilotChatScenario, SidebarMode } from "./context/SidebarContext";
import DesignPlaygroundPage from "./pages/DesignPlaygroundPage";
import CarbonComponentsPage from "./pages/CarbonComponentsPage";
import ExamplePage1 from "./pages/ExamplePage1";
import ExamplePage2 from "./pages/ExamplePage2";
import ExamplePage3 from "./pages/ExamplePage3";
import ExamplePage4 from "./pages/ExamplePage4";
import ExamplePage5 from "./pages/ExamplePage5";
import ChatDrivenActionsPage from "./pages/chat-driven-actions/ChatDrivenActionsPage";
import NotFoundPage from "./pages/NotFoundPage";

export const ROUTES = {
  home: "/",
  carbonComponents: "/carbon-components",
  choicePicker: "/choice-picker",
  chatDrivenActions: "/chat-driven-actions",
  example: (n: 1 | 2 | 3 | 4 | 5) => `/example-page-${n}`,
} as const;

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === ROUTES.home;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(null);
  const [chatScenario, setChatScenario] = useState<CopilotChatScenario | null>(null);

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
    <Box display="flex" flexDirection="column" minHeight="100vh">
      <GlobalNav />
      <Box display="flex" flex={1} className="appBody">
        <Box className={`sidebarWrapper${isHome ? " sidebarWrapper--agentHub" : ""}`}>
          {isHome ? (
            <AgentHubSidebar />
          ) : (
          <VerticalMenu
            aria-label="Site navigation"
            width="300px"
            height="100%"
          >
            <VerticalMenuItem
              title="Home"
              iconType="home"
              active={pathname === ROUTES.home}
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
          )}
        </Box>
        <Box as="main" flex={1} className="mainContent">
          <Routes>
            <Route path={ROUTES.home} element={<DesignPlaygroundPage />} />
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
    </SidebarContext.Provider>
  );
}
