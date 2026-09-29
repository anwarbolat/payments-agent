import { useEffect, useRef, useState } from "react";

/** Lets the next in-app navigation through without the unsaved-changes dialog. */
let allowNextUnsavedNavigation = false;

export const UNSAVED_FORM_RESOLVED_EVENT = "sbc:unsaved-form-resolved";

/** @deprecated Use UNSAVED_FORM_RESOLVED_EVENT */
export const UNSAVED_CUSTOMER_RESOLVED_EVENT = UNSAVED_FORM_RESOLVED_EVENT;

export function allowNextUnsavedFormNavigation() {
  allowNextUnsavedNavigation = true;
}

/** @deprecated Use allowNextUnsavedFormNavigation */
export const allowNextUnsavedCustomerNavigation = allowNextUnsavedFormNavigation;

/** Page Save or Discard finished — other UI can stop treating the form as dirty. */
export function markUnsavedFormResolved() {
  allowNextUnsavedFormNavigation();
  window.dispatchEvent(new Event(UNSAVED_FORM_RESOLVED_EVENT));
}

/** @deprecated Use markUnsavedFormResolved */
export const markUnsavedCustomerResolved = markUnsavedFormResolved;

type HistoryUrl = string | URL | null | undefined;

function isSamePage(url: HistoryUrl) {
  if (url == null || url === "") return true;
  const next = new URL(String(url), window.location.href);
  return next.pathname === window.location.pathname;
}

function pathFromUrl(url: HistoryUrl) {
  const next = new URL(String(url), window.location.href);
  return `${next.pathname}${next.search}${next.hash}`;
}

/**
 * PROTOTYPE: pause in-app navigation while a form has unsaved entered data.
 * BrowserRouter does not support React Router's navigation blocker, so this
 * watches history updates the shell uses when someone leaves the page.
 */
export default function useUnsavedFormLeaveGuard(enabled: boolean) {
  const bypassRef = useRef(false);
  const pendingPathRef = useRef<string | null>(null);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const originalPushState = window.history.pushState.bind(window.history);
    const originalReplaceState = window.history.replaceState.bind(window.history);

    const guard =
      (original: History["pushState"]): History["pushState"] =>
      (data, unused, url) => {
        if (bypassRef.current || allowNextUnsavedNavigation || isSamePage(url)) {
          if (allowNextUnsavedNavigation && !isSamePage(url)) {
            allowNextUnsavedNavigation = false;
          }
          original(data, unused, url);
          return;
        }
        pendingPathRef.current = pathFromUrl(url);
        setLeaveDialogOpen(true);
      };

    window.history.pushState = guard(originalPushState);
    window.history.replaceState = guard(originalReplaceState);

    return () => {
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, [enabled]);

  const allowNextNavigation = () => {
    bypassRef.current = true;
  };

  return {
    leaveDialogOpen,
    closeLeaveDialog: () => setLeaveDialogOpen(false),
    pendingPathRef,
    allowNextNavigation,
  };
}
