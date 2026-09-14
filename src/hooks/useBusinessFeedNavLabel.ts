import { useLocalStorage } from "uifork";
import {
  BUSINESS_FEED_UIFORK_STORAGE_KEY,
  getBusinessFeedNavLabelForVersion,
} from "../data/businessFeedNavLabel";

/** Sidebar and tab title for `/` — **Overview** on Business feed v2, **Feed** on v1. */
export function useBusinessFeedNavLabel(): string {
  const version = useBusinessFeedUiforkVersion();
  return getBusinessFeedNavLabelForVersion(version);
}

/** Active Business feed UIFork version — drives v2-only destinations such as `/feed`. */
export function useBusinessFeedUiforkVersion(): string {
  const [version] = useLocalStorage(BUSINESS_FEED_UIFORK_STORAGE_KEY, "v1", true);
  return version;
}
