import { useLocalStorage } from "uifork";
import SpendPlaceholderPage from "./SpendPlaceholderPage";
import VatPageV3 from "./VatPage.v3";

/** Matches the version key used by the UIFork-wrapped Business Feed. */
const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";

/**
 * Keep the VAT exploration scoped to app V3.
 * V1 and V2 retain the original placeholder page.
 */
export default function VatPage() {
  const [businessFeedVersion] = useLocalStorage(
    BUSINESS_FEED_UIFORK_STORAGE_KEY,
    "v1",
    true,
  );

  return businessFeedVersion === "v3" ? <VatPageV3 /> : <SpendPlaceholderPage />;
}
