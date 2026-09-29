import type { NavigateOptions } from "react-router-dom";

type CopilotPageOpenHandler = (path: string, options?: NavigateOptions) => void;

let openPageHandler: CopilotPageOpenHandler | null = null;

/** Wired by AskSageCopilotProvider so chat handlers can open product pages with dock motion. */
export function registerCopilotPageOpener(handler: CopilotPageOpenHandler | null): void {
  openPageHandler = handler;
}

export function requestCopilotPageOpen(path: string, options?: NavigateOptions): void {
  openPageHandler?.(path, options);
}
