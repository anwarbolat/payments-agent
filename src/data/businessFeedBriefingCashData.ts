// MOCK DATA — replace with real API responses

import { ROSE_AND_RYE_BUSINESS_HEALTH } from "./businessHealthData";

export type BusinessFeedBriefingCashAccount = {
  id: string;
  label: string;
  balance: number;
  pendingReviewCount: number;
};

/** Feed-friendly labels — matches copy in the daily briefing narrative. */
function shortAccountLabel(fullName: string): string {
  if (fullName.includes("Barclays")) return "Barclays";
  if (fullName.includes("Starling")) return "Starling";
  if (fullName.includes("American Express")) return "Amex";
  return fullName;
}

/** Horizontal bar chart rows for the Afternoon briefing pod — sums to totalCash. */
export function getBusinessFeedBriefingCashAccounts(): BusinessFeedBriefingCashAccount[] {
  return ROSE_AND_RYE_BUSINESS_HEALTH.bankAccounts.map((account) => ({
    id: account.id,
    label: shortAccountLabel(account.name),
    balance: account.balanceValue,
    pendingReviewCount: account.unreconciledCount,
  }));
}

export const BUSINESS_FEED_BRIEFING_TOTAL_CASH = ROSE_AND_RYE_BUSINESS_HEALTH.totalCash;
