import { createContext } from "react";

export type SidebarMode = "chat" | "insights" | null;

export const SidebarContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  sidebarMode: SidebarMode;
  setSidebarMode: (mode: SidebarMode) => void;
}>({
  open: false,
  setOpen: () => {},
  sidebarMode: null,
  setSidebarMode: () => {},
});
