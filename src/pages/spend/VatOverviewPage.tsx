import { useLocalStorage } from "uifork";
import SpendPlaceholderPage from "./SpendPlaceholderPage";
import VatOverviewPageV3 from "./VatOverviewPage.v3";

/** Matches the version key used by the UIFork-wrapped Business Feed. */
const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";

export default function VatOverviewPage() {
  const [businessFeedVersion] = useLocalStorage(
    BUSINESS_FEED_UIFORK_STORAGE_KEY,
    "v1",
    true,
  );

  return businessFeedVersion === "v3" ? <VatOverviewPageV3 /> : <SpendPlaceholderPage />;
}
