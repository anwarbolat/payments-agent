import { BUSINESS_FEED_NAV_LABEL_V2 } from "../data/businessFeedNavLabel";

/** Sidebar label for `/` — **Overview** (customisable canvas). */
export function useBusinessFeedNavLabel(): string {
  return BUSINESS_FEED_NAV_LABEL_V2;
}

/** Business owner home feed is v2-only (customisable canvas at `/`). */
export function useBusinessFeedUiforkVersion(): string {
  return "v2";
}
