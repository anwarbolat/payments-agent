import BusinessFeedFullPage from "./BusinessFeedFullPage";

/**
 * Client Business feed — same full feed as business-owner v2 `/feed` (priority pods,
 * Agents and Connectors on the right), not the Overview landing at `/`.
 */
export default function ClientBusinessFeedPage() {
  return <BusinessFeedFullPage />;
}
