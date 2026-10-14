import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import DailyBriefingWorkspace from "./DailyBriefingWorkspace";
import {
  cancelDailyBriefingOpen,
  CLOSE_DAILY_BRIEFING_EVENT,
  OPEN_DAILY_BRIEFING_EVENT,
} from "../../utils/openDailyBriefing";

/**
 * Listens for Copilot "open daily briefing" requests and mounts the
 * page-level overlay (same pattern as Split on transactions).
 *
 * Navigating to another product area closes the briefing; switching to a
 * non-briefing chat also closes it (see requestCloseDailyBriefing).
 * Docked Copilot stays open (dismissChatIfOpen already leaves the rail alone).
 */
export default function DailyBriefingHost() {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const openedOnPathRef = useRef<string | null>(null);

  const handleClose = useCallback(() => {
    // Drop any deferred open so a leftover timer cannot reopen this overlay.
    cancelDailyBriefingOpen();
    openedOnPathRef.current = null;
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const onOpen = () => {
      openedOnPathRef.current = pathname;
      setIsOpen(true);
    };
    const onClose = () => {
      openedOnPathRef.current = null;
      setIsOpen(false);
    };
    window.addEventListener(OPEN_DAILY_BRIEFING_EVENT, onOpen);
    window.addEventListener(CLOSE_DAILY_BRIEFING_EVENT, onClose);
    return () => {
      window.removeEventListener(OPEN_DAILY_BRIEFING_EVENT, onOpen);
      window.removeEventListener(CLOSE_DAILY_BRIEFING_EVENT, onClose);
    };
  }, [pathname]);

  // Leave the briefing when the user moves to another product area.
  useEffect(() => {
    if (!isOpen || openedOnPathRef.current == null) return;
    if (pathname === openedOnPathRef.current) return;
    openedOnPathRef.current = null;
    cancelDailyBriefingOpen();
    setIsOpen(false);
  }, [pathname, isOpen]);

  if (!isOpen) return null;

  return <DailyBriefingWorkspace onClose={handleClose} />;
}
