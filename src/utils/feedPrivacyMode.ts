/** Mask shown when feed privacy mode hides monetary values. */
export const PRIVACY_CURRENCY_GBP = "£••••••";

export const PRIVACY_AMOUNT = "••••••";

/** Replace GBP amounts and decimal figures in copy — prototype privacy toggle. */
export function maskMoneyInText(text: string, hidden: boolean): string {
  if (!hidden) {
    return text;
  }

  return text
    .replace(/£[\d,]+(?:\.\d{2})?/g, PRIVACY_CURRENCY_GBP)
    .replace(/\b[\d,]+\.\d{2}\b/g, PRIVACY_AMOUNT);
}

export function formatCurrencyForPrivacy(
  amount: number,
  hidden: boolean,
  formatter: (value: number) => string,
): string {
  return hidden ? PRIVACY_CURRENCY_GBP : formatter(amount);
}

export function formatTableAmountForPrivacy(
  amount: number,
  hidden: boolean,
  formatter: (value: number) => string,
): string {
  return hidden ? PRIVACY_AMOUNT : formatter(amount);
}
