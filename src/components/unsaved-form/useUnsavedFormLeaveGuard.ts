import { useEffect, useRef, useState } from "react";

/** Lets the next in-app navigation through without the unsaved-changes dialog. */
let allowNextUnsavedNavigation = false;
/** Clears a leftover bypass after Copilot/form code finishes its intended navigate. */
let allowNextExpiryTimer: number | null = null;

export const UNSAVED_FORM_RESOLVED_EVENT = "sbc:unsaved-form-resolved";

/** @deprecated Use UNSAVED_FORM_RESOLVED_EVENT */
export const UNSAVED_CUSTOMER_RESOLVED_EVENT = UNSAVED_FORM_RESOLVED_EVENT;

/** Dirty create/edit form currently on screen — Copilot checks this before navigating away. */
export type ActiveUnsavedForm = {
  /** Shown in Copilot copy, e.g. "Matt Jones" or "This invoice". */
  label: string;
  /** Shorter name for the Quick Pick prompt when useful. */
  shortLabel?: string;
  /** Pathname of the form page (used to ignore same-page updates). */
  formPath: string;
};

let activeUnsavedForm: ActiveUnsavedForm | null = null;

export function getActiveUnsavedForm(): ActiveUnsavedForm | null {
  return activeUnsavedForm;
}

export function setActiveUnsavedForm(form: ActiveUnsavedForm | null) {
  activeUnsavedForm = form;
}

function clearAllowNextExpiryTimer() {
  if (allowNextExpiryTimer != null) {
    window.clearTimeout(allowNextExpiryTimer);
    allowNextExpiryTimer = null;
  }
}

/**
 * Allow exactly one upcoming history change past the leave guard.
 * Auto-expires after the current turn so Copilot opening a form cannot leave
 * a permanent bypass for later sidebar navigation.
 */
export function allowNextUnsavedFormNavigation() {
  allowNextUnsavedNavigation = true;
  clearAllowNextExpiryTimer();
  allowNextExpiryTimer = window.setTimeout(() => {
    allowNextUnsavedNavigation = false;
    allowNextExpiryTimer = null;
  }, 0);
}

/** @deprecated Use allowNextUnsavedFormNavigation */
export const allowNextUnsavedCustomerNavigation = allowNextUnsavedFormNavigation;

/** Page Save or Discard finished — other UI can stop treating the form as dirty. */
export function markUnsavedFormResolved() {
  allowNextUnsavedFormNavigation();
  setActiveUnsavedForm(null);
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

export function isSameFormPath(formPath: string, destinationPath: string) {
  try {
    const form = new URL(formPath, window.location.origin);
    const destination = new URL(destinationPath, window.location.origin);
    return form.pathname === destination.pathname;
  } catch {
    return formPath === destinationPath;
  }
}

function consumeAllowNextUnsavedNavigation() {
  if (!allowNextUnsavedNavigation) return false;
  allowNextUnsavedNavigation = false;
  clearAllowNextExpiryTimer();
  return true;
}

/**
 * PROTOTYPE: pause in-app navigation while a form has unsaved entered data.
 * BrowserRouter does not support React Router's navigation blocker, so this
 * watches history updates the shell uses when someone leaves the page.
 *
 * When enabled, also registers the form so Copilot can offer Stay / Discard
 * in chat before navigating away.
 */
export default function useUnsavedFormLeaveGuard(
  enabled: boolean,
  identity?: { label: string; shortLabel?: string },
) {
  const bypassRef = useRef(false);
  const pendingPathRef = useRef<string | null>(null);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const label = identity?.label ?? "Your changes";
  const shortLabel = identity?.shortLabel;

  useEffect(() => {
    if (!enabled) {
      if (activeUnsavedForm?.formPath === window.location.pathname) {
        setActiveUnsavedForm(null);
      }
      return;
    }

    const session: ActiveUnsavedForm = {
      label,
      shortLabel,
      formPath: window.location.pathname,
    };
    setActiveUnsavedForm(session);

    return () => {
      if (getActiveUnsavedForm()?.formPath === session.formPath) {
        setActiveUnsavedForm(null);
      }
    };
  }, [enabled, label, shortLabel]);

  useEffect(() => {
    if (!enabled) return;

    const originalPushState = window.history.pushState.bind(window.history);
    const originalReplaceState = window.history.replaceState.bind(window.history);

    const guard =
      (original: History["pushState"]): History["pushState"] =>
      (data, unused, url) => {
        // Same-page updates (e.g. Copilot replacing a draft) must not consume
        // the one-shot bypass — that flag is only for leaving the form.
        if (bypassRef.current || isSamePage(url)) {
          original(data, unused, url);
          return;
        }
        if (consumeAllowNextUnsavedNavigation()) {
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
