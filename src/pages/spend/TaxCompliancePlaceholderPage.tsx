import { Navigate } from "react-router-dom";
import { useLocalStorage } from "uifork";
import SpendPlaceholderPage from "./SpendPlaceholderPage";

const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";

export default function TaxCompliancePlaceholderPage() {
  const [businessFeedVersion] = useLocalStorage(
    BUSINESS_FEED_UIFORK_STORAGE_KEY,
    "v1",
    true,
  );

  return businessFeedVersion === "v3" ? (
    <SpendPlaceholderPage />
  ) : (
    <Navigate to="/spend/vat" replace />
  );
}
