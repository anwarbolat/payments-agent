import { useState, useEffect, useContext } from "react";
import { SidebarContext } from "../../context/SidebarContext";
import { CopilotInsightsSidebar } from "./CopilotInsightsSidebar";
import { CopilotChatSidebar } from "./CopilotChatSidebar";
import type { CopilotSidebarsProps } from "./types";
import "./copilot-sidebar.css";

/**
 * Portable Copilot sidebar entry point.
 * Wrap your app in SidebarContext.Provider and render this component once.
 */
export function CopilotSidebars({ variant = "v3" }: CopilotSidebarsProps) {
  const { open: navSidebarOpen, setOpen: setNavSidebarOpen, sidebarMode } =
    useContext(SidebarContext);
  const [chatSidebarOpen, setChatSidebarOpen] = useState(false);
  const [insightsSidebarOpen, setInsightsSidebarOpen] = useState(false);

  useEffect(() => {
    if (navSidebarOpen) {
      if (sidebarMode === "insights") {
        setInsightsSidebarOpen(true);
      } else {
        setChatSidebarOpen(true);
      }
      setNavSidebarOpen(false);
    }
  }, [navSidebarOpen, setNavSidebarOpen, sidebarMode]);

  return (
    <>
      <CopilotInsightsSidebar
        open={insightsSidebarOpen}
        onClose={() => setInsightsSidebarOpen(false)}
      />
      <CopilotChatSidebar
        open={chatSidebarOpen}
        onClose={() => setChatSidebarOpen(false)}
        variant={variant}
      />
    </>
  );
}

export default CopilotSidebars;
