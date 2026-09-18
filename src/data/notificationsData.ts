// MOCK DATA — replace with real notification API responses.

export const NOTIFICATIONS_EMPTY_STATE = {
  title: "You're all caught up",
  body: "When we have updates about your books, tax, or payments, they'll show here.",
} as const;

/** Unread count for the header bell — prototype only until the panel lists items. */
export const NOTIFICATIONS_UNREAD_COUNT = 0;

export function formatNotificationsUnreadLabel(count: number): string {
  if (count <= 0) return "Notifications";
  if (count === 1) return "Notifications, 1 unread";
  return `Notifications, ${count} unread`;
}

export function formatNotificationsUnreadBadge(count: number): string {
  if (count <= 0) return "";
  if (count > 9) return "9+";
  return String(count);
}
