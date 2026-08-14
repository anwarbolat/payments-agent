import { useCallback, useSyncExternalStore } from "react";

let showReconnectMessage = false;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return showReconnectMessage;
}

/** PROTOTYPE: reconnect banner visibility — session-only, shared across bank views. */
export function useReconnectMessageVisibility() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, () => false);

  const toggleReconnectMessage = useCallback(() => {
    showReconnectMessage = !showReconnectMessage;
    emitChange();
  }, []);

  return {
    showReconnectMessage: visible,
    toggleReconnectMessage,
  };
}
