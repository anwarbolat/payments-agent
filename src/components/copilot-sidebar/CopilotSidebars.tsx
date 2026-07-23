import { useState, useEffect, useContext } from "react";
import { SidebarContext } from "../../context/SidebarContext";
import { CopilotInsightsSidebar } from "./CopilotInsightsSidebar";
import { CopilotChatSidebar } from "./CopilotChatSidebar";
import "./copilot-sidebar.css";

/**
 * Portable Copilot sidebar entry point.
 * Wrap your app in SidebarContext.Provider and render this component once.
 */
export function CopilotSidebars() {
  const {
    open: navSidebarOpen,
    setOpen: setNavSidebarOpen,
    sidebarMode,
    chatScenario,
    setChatScenario,
  } = useContext(SidebarContext);
  const [chatSidebarOpen, setChatSidebarOpen] = useState(false);
  const [insightsSidebarOpen, setInsightsSidebarOpen] = useState(false);
  const [chatInstanceKey, setChatInstanceKey] = useState(0);

  useEffect(() => {
    if (navSidebarOpen) {
      if (sidebarMode === "insights") {
        setInsightsSidebarOpen(true);
      } else {
        if (chatScenario) {
          setChatInstanceKey((key) => key + 1);
        }
        setChatSidebarOpen(true);
      }
      setNavSidebarOpen(false);
    }
  }, [navSidebarOpen, setNavSidebarOpen, sidebarMode, chatScenario]);

  return (
    <>
      <CopilotInsightsSidebar
        open={insightsSidebarOpen}
        onClose={() => setInsightsSidebarOpen(false)}
      />
      <CopilotChatSidebar
        key={chatInstanceKey}
        open={chatSidebarOpen}
        onClose={() => {
          setChatSidebarOpen(false);
          setChatScenario(null);
        }}
        chatScenario={chatScenario}
      />
    </>
  );
}

export default CopilotSidebars;
